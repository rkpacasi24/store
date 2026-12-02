const HttpError = require("./http.error");

module.exports = {
  notFound: () => new HttpError(404, "Sale not found"),
  forbidden: () => new HttpError(403, "You are not allowed to access this sale"),
  invalidItems: (errors) => new HttpError(422, errors[0], { errors }),
  alreadyVoided: () => new HttpError(409, "The sale is already voided"),
  shiftOfOtherUser: () =>
    new HttpError(403, "The sale belongs to another user's open shift: they must void it"),
  voidNotFound: () => new HttpError(404, "Voided sale not found"),
  refundNotAllowed: () =>
    new HttpError(422, "Only a sale voided after its shift closed is refunded as an expense"),
  alreadyRefunded: () => new HttpError(409, "This voided sale was already refunded"),
  refundExceedsSale: () => new HttpError(422, "The refund cannot exceed the sale total"),
};
