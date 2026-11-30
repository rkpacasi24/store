const Joi = require("joi");
const { ROLES } = require("../constants/roles");

const createUserSchema = Joi.object({
  name: Joi.string().trim().required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().uppercase().valid(...ROLES).required(),
});

module.exports = { createUserSchema };
