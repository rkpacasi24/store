const { toAmount } = require("../utils/money.utils");

const shiftExpenseDecorator = (expense) => ({
  id: expense.id,
  shift_id: expense.shift_id,
  payment_method_code: expense.payment_method_code,
  amount: toAmount(expense.amount),
  description: expense.description,
  is_refund: expense.sale_void_id !== null,
  sale_void_id: expense.sale_void_id,
  sale_id: expense.saleVoid?.sale_id ?? null,
  created_at: expense.created_at,
});

module.exports = shiftExpenseDecorator;
