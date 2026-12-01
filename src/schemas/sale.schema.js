const Joi = require("joi");
const { paymentMethodCode } = require("./shift.schema");

const storeSaleSchema = Joi.object({
  payment_method_code: paymentMethodCode().required(),
  payment_reference: Joi.string().trim().max(255).allow("", null),
  items: Joi.array()
    .items(
      Joi.object({
        product_id: Joi.number().integer().positive().required(),
        quantity: Joi.number().integer().min(1).required(),
      })
    )
    .unique("product_id")
    .min(1)
    .required(),
});

const voidSaleSchema = Joi.object({
  reason_voided: Joi.string().trim().min(3).max(255).required(),
});

module.exports = { storeSaleSchema, voidSaleSchema };
