const { fn, col, Op } = require("sequelize");
const {
  sequelize,
  Shift,
  Sale,
  ShiftExpense,
  ShiftReconciliation,
  PaymentMethod,
} = require("../models");
const ShiftErrors = require("../errors/shift.errors");
const { ROLE_ADMIN } = require("../constants/roles");
const {
  SHIFT_STATUS_OPEN,
  SHIFT_STATUS_CLOSED,
  SALE_STATUS_VALID,
  SALE_STATUS_VOIDED,
} = require("../constants/sales");
const { toCents, centsToStorage, centsToNumber } = require("../utils/money.utils");

// ── Access ──────────────────────────────────────────────────────────────────
// ADMIN sees every shift; a SELLER only their own. Only the owner operates a shift
// (sells, adds expenses, closes it), whatever their role.

const isAdmin = (user) => user.role === ROLE_ADMIN;

const isShiftOwner = (user, shift) => shift.user_id === user.id;

const canViewShift = (user, shift) => isAdmin(user) || isShiftOwner(user, shift);

// Where clause limited to what `user` may see.
const visibleShiftsWhere = (user, where = {}) =>
  isAdmin(user) ? where : { ...where, user_id: user.id };

const findVisibleShift = async (user, id) => {
  const shift = await Shift.findByPk(id);
  if (!shift) throw ShiftErrors.notFound();
  // 404 rather than 403 would hide that the shift exists, but the id is sequential
  // anyway; a clear 403 is more useful to the front.
  if (!canViewShift(user, shift)) throw ShiftErrors.forbidden();
  return shift;
};

const findActiveShift = (userId, options = {}) =>
  Shift.findOne({ where: { user_id: userId, status: SHIFT_STATUS_OPEN }, ...options });

// ── Payment methods ─────────────────────────────────────────────────────────

const getActivePaymentMethods = (transaction) =>
  PaymentMethod.findAll({ where: { is_active: true }, order: [["code", "ASC"]], transaction });

const assertActiveMethods = (codes, activeMethods) => {
  const activeCodes = activeMethods.map((method) => method.code);
  const unknown = codes.filter((code) => !activeCodes.includes(code));
  if (unknown.length) throw ShiftErrors.unknownPaymentMethods(unknown);
};

// ── Totals ──────────────────────────────────────────────────────────────────

const sumByMethod = (rows) =>
  Object.fromEntries(rows.map((row) => [row.payment_method_code, toCents(row.total)]));

/**
 * Money of the shift per payment method, in cents:
 * expected = initial + valid sales - expenses - refunds.
 *
 * Sales voided while the shift was open are excluded (the money never stayed).
 * A sale voided after the close stays counted here and is refunded as an expense
 * of the shift that pays it back.
 */
const getShiftTotals = async (shift, transaction) => {
  const [sales, expenses, voided] = await Promise.all([
    Sale.findAll({
      attributes: ["payment_method_code", [fn("COALESCE", fn("SUM", col("total_amount")), 0), "total"]],
      where: {
        shift_id: shift.id,
        [Op.or]: [
          { status: SALE_STATUS_VALID },
          // Voided after this shift closed: it was valid when the drawer was counted.
          // Same rule as isVoidedOutsideShift (utils/sale.utils.js).
          sequelize.literal(
            "(`Sale`.`status` = 'VOIDED' AND EXISTS (SELECT 1 FROM sale_voids sv WHERE sv.sale_id = `Sale`.`id` AND sv.outside_shift))"
          ),
        ],
      },
      group: ["payment_method_code"],
      raw: true,
      transaction,
    }),
    ShiftExpense.findAll({
      attributes: [
        "payment_method_code",
        [sequelize.literal("sale_void_id IS NOT NULL"), "is_refund"],
        [fn("COALESCE", fn("SUM", col("amount")), 0), "total"],
      ],
      where: { shift_id: shift.id },
      group: ["payment_method_code", sequelize.literal("sale_void_id IS NOT NULL")],
      raw: true,
      transaction,
    }),
    Sale.findOne({
      attributes: [
        [fn("COUNT", col("id")), "count"],
        [fn("COALESCE", fn("SUM", col("total_amount")), 0), "total"],
      ],
      where: { shift_id: shift.id, status: SALE_STATUS_VOIDED },
      raw: true,
      transaction,
    }),
  ]);

  const salesByMethod = sumByMethod(sales);
  const expensesByMethod = sumByMethod(expenses.filter((row) => !Number(row.is_refund)));
  const refundsByMethod = sumByMethod(expenses.filter((row) => Number(row.is_refund)));
  const initialByMethod = Object.fromEntries(
    shift.initial_balance.map((item) => [item.payment_method_code, toCents(item.amount)])
  );

  const codes = [
    ...new Set([
      ...Object.keys(initialByMethod),
      ...Object.keys(salesByMethod),
      ...Object.keys(expensesByMethod),
      ...Object.keys(refundsByMethod),
    ]),
  ].sort();

  const methods = codes.map((code) => {
    const initial = initialByMethod[code] || 0;
    const salesTotal = salesByMethod[code] || 0;
    const expensesTotal = expensesByMethod[code] || 0;
    const refundsTotal = refundsByMethod[code] || 0;
    return {
      payment_method_code: code,
      initial,
      sales: salesTotal,
      expenses: expensesTotal,
      refunds: refundsTotal,
      expected: initial + salesTotal - expensesTotal - refundsTotal,
    };
  });

  return { methods, voided: { count: Number(voided?.count || 0), total: toCents(voided?.total) } };
};

// Same totals with every amount as a number, for the API.
const totalsToResponse = ({ methods, voided }) => {
  const sum = (key) => centsToNumber(methods.reduce((acc, method) => acc + method[key], 0));
  return {
    by_method: methods.map((method) => ({
      payment_method_code: method.payment_method_code,
      initial: centsToNumber(method.initial),
      sales: centsToNumber(method.sales),
      expenses: centsToNumber(method.expenses),
      refunds: centsToNumber(method.refunds),
      expected: centsToNumber(method.expected),
    })),
    initial: sum("initial"),
    sales: sum("sales"),
    expenses: sum("expenses"),
    refunds: sum("refunds"),
    expected: sum("expected"),
    voided_sales: { count: voided.count, total: centsToNumber(voided.total) },
  };
};

// ── Open / close ────────────────────────────────────────────────────────────

/**
 * Opens a shift for `user` with an initial balance for every active method
 * (methods left out start at 0). If the user already has one open, returns it:
 * `created` tells both cases apart.
 */
const openShift = async (user, { initial_balance }) => {
  const existing = await findActiveShift(user.id);
  if (existing) return { shift: existing, created: false };

  const activeMethods = await getActivePaymentMethods();
  assertActiveMethods(initial_balance.map((item) => item.payment_method_code), activeMethods);

  const provided = Object.fromEntries(
    initial_balance.map((item) => [item.payment_method_code, toCents(item.amount)])
  );
  const normalizedBalance = activeMethods.map((method) => ({
    payment_method_code: method.code,
    amount: centsToNumber(provided[method.code] || 0),
  }));

  try {
    const shift = await Shift.create({
      user_id: user.id,
      status: SHIFT_STATUS_OPEN,
      start_datetime: new Date(),
      initial_balance: normalizedBalance,
    });
    return { shift, created: true };
  } catch (error) {
    // Two opens at the same time: uq_shifts_open_user lets one through.
    if (error.name === "SequelizeUniqueConstraintError") {
      return { shift: await findActiveShift(user.id), created: false };
    }
    throw error;
  }
};

/**
 * Closes the open shift `id` of `user`: every active payment method must be
 * counted, and each one gets a reconciliation (counted vs. expected).
 */
const closeShift = async (user, id, { report, closing_notes }) =>
  sequelize.transaction(async (transaction) => {
    // FOR UPDATE: a sale or expense being written waits, so the totals below are final.
    const shift = await Shift.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!shift) throw ShiftErrors.notFound();
    if (!isShiftOwner(user, shift)) throw ShiftErrors.notOwner();
    if (shift.status !== SHIFT_STATUS_OPEN) throw ShiftErrors.notOpen();

    const activeMethods = await getActivePaymentMethods(transaction);
    const reportedCodes = report.map((item) => item.payment_method_code);
    const missing = activeMethods
      .map((method) => method.code)
      .filter((code) => !reportedCodes.includes(code));
    if (missing.length) throw ShiftErrors.missingPaymentMethods(missing);

    const totals = await getShiftTotals(shift, transaction);
    const expectedByMethod = Object.fromEntries(
      totals.methods.map((method) => [method.payment_method_code, method.expected])
    );

    // Methods that were deactivated during the shift may still hold money: they are
    // reconciled against 0 counted when the report leaves them out.
    const reportByCode = Object.fromEntries(report.map((item) => [item.payment_method_code, item]));
    const codes = [...new Set([...reportedCodes, ...Object.keys(expectedByMethod)])].sort();

    let totalDiscrepancy = 0;
    const reconciliations = [];
    for (const code of codes) {
      const item = reportByCode[code];
      const system = expectedByMethod[code] || 0;
      const physical = toCents(item?.physical_amount);
      const discrepancy = physical - system;
      totalDiscrepancy += Math.abs(discrepancy);
      reconciliations.push(
        await ShiftReconciliation.create(
          {
            shift_id: shift.id,
            payment_method_code: code,
            system_calculated_amount: centsToStorage(system),
            physical_reported_amount: centsToStorage(physical),
            discrepancy: centsToStorage(discrepancy),
            adjustment_reason: item?.adjustment_reason || null,
          },
          { transaction }
        )
      );
    }

    await shift.update(
      {
        status: SHIFT_STATUS_CLOSED,
        end_datetime: new Date(),
        total_discrepancy: centsToStorage(totalDiscrepancy),
        closing_notes: closing_notes || null,
      },
      { transaction }
    );

    return { shift, reconciliations, totals };
  });

module.exports = {
  isAdmin,
  isShiftOwner,
  canViewShift,
  visibleShiftsWhere,
  findVisibleShift,
  findActiveShift,
  getActivePaymentMethods,
  assertActiveMethods,
  getShiftTotals,
  totalsToResponse,
  openShift,
  closeShift,
};
