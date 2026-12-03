const Joi = require("joi");
const { ROLES } = require("../constants/roles");

const name = () => Joi.string().trim().max(100);
const email = () => Joi.string().trim().lowercase().email().max(255);
const password = () => Joi.string().min(8).max(72); // bcrypt ignores bytes past 72
const role = () =>
  Joi.string()
    .uppercase()
    .valid(...ROLES);

const createUserSchema = Joi.object({
  name: name().required(),
  email: email().required(),
  password: password().required(),
  role: role().required(),
});

const updateUserSchema = Joi.object({
  name: name(),
  email: email(),
  password: password(),
  role: role(),
})
  .min(1)
  .messages({ "object.min": "Send at least one field to update." });

const listUsersSchema = Joi.object({
  page: Joi.number().integer().min(1),
  per_page: Joi.number().integer().min(1).max(100),
  search: Joi.string().trim().max(255).allow(""),
  role: role(),
  // Soft deleted users: left out by default, "with" adds them, "only" lists just them.
  trashed: Joi.string().lowercase().valid("with", "only"),
  sort_by: Joi.string().valid("name", "email", "role", "created_at").default("created_at"),
  order: Joi.string().uppercase().valid("ASC", "DESC").default("DESC"),
});

module.exports = { createUserSchema, updateUserSchema, listUsersSchema };
