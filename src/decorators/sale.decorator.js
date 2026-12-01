const { toAmount } = require("../utils/money.utils");
const { SALE_STATUS_VOIDED } = require("../constants/sales");
const { isVoidedOutsideShift } = require("../utils/sale.utils");

const saleDecorator = (sale) => {
  const decorated = {
    id: sale.id,
    shift_id: sale.shift_id,
    status: sale.status,
    payment_method_code: sale.payment_method_code,
    payment_method_name: sale.paymentMethod?.name ?? sale.payment_method_code,
    payment_reference: sale.payment_reference,
    total_amount: toAmount(sale.total_amount),
    created_at: sale.created_at,
    user: sale.user ? { id: sale.user.id, name: sale.user.name } : null,
    items: (sale.items ?? []).map((item) => ({
      id: item.id,
      product_id: item.product_id,
      product_name: item.product?.name ?? null,
      quantity: item.quantity,
      unit_price: toAmount(item.unit_price),
      subtotal: toAmount(item.subtotal),
    })),
  };

  if (sale.status === SALE_STATUS_VOIDED) {
    const saleVoid = sale.saleVoid;
    const outsideShift = isVoidedOutsideShift(saleVoid);
    decorated.void = {
      id: saleVoid?.id ?? null,
      reason: sale.reason_voided,
      voided_at: saleVoid?.voided_at ?? null,
      voided_by: saleVoid?.voidedBy ? { id: saleVoid.voidedBy.id, name: saleVoid.voidedBy.name } : null,
      // Voided after its shift closed: the money left with that shift, so it is
      // given back as an expense (refund) of an open shift.
      outside_shift: outsideShift,
      refund_pending: outsideShift && !saleVoid?.refundExpense,
      refund_expense_id: saleVoid?.refundExpense?.id ?? null,
    };
  }

  return decorated;
};

module.exports = saleDecorator;
