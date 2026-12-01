const { toAmount } = require("../utils/money.utils");

const reconciliationDecorator = (reconciliation) => ({
  payment_method_code: reconciliation.payment_method_code,
  system_calculated_amount: toAmount(reconciliation.system_calculated_amount),
  physical_reported_amount: toAmount(reconciliation.physical_reported_amount),
  discrepancy: toAmount(reconciliation.discrepancy),
  adjustment_reason: reconciliation.adjustment_reason,
});

/**
 * @param {object} shift
 * @param {object} [extra]
 * @param {object} [extra.totals]          output of totalsToResponse
 * @param {object[]} [extra.reconciliations]
 * @param {number} [extra.totalSales]      for lists, from a subquery
 */
const shiftDecorator = (shift, { totals, reconciliations, totalSales } = {}) => {
  const decorated = {
    id: shift.id,
    status: shift.status,
    start_datetime: shift.start_datetime,
    end_datetime: shift.end_datetime ?? null,
    initial_balance: shift.initial_balance.map((item) => ({
      payment_method_code: item.payment_method_code,
      amount: toAmount(item.amount),
    })),
    total_discrepancy: toAmount(shift.total_discrepancy),
    has_discrepancy: toAmount(shift.total_discrepancy) !== 0,
    closing_notes: shift.closing_notes ?? null,
  };

  if (shift.user) decorated.user = { id: shift.user.id, name: shift.user.name };
  if (totalSales !== undefined) decorated.total_sales = toAmount(totalSales);
  if (totals) decorated.totals = totals;
  if (reconciliations) decorated.reconciliations = reconciliations.map(reconciliationDecorator);

  return decorated;
};

module.exports = shiftDecorator;
