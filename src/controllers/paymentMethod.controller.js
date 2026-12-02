const { getActivePaymentMethods } = require("../services/shift.service");
const paymentMethodDecorator = require("../decorators/paymentMethod.decorator");
const { sendError } = require("../utils/response.utils");

exports.index = async (req, res) => {
  try {
    const methods = await getActivePaymentMethods();
    return res.status(200).json({ data: methods.map(paymentMethodDecorator) });
  } catch (error) {
    return sendError(res, error, "Error fetching payment methods", "PAYMENT_METHODS_FAILED");
  }
};
