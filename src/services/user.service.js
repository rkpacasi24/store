const { User } = require("../models");
const { hashPassword } = require("../utils/password.utils");

// Creates a user; `data` must already be validated with createUserSchema.
const createUser = async (data) =>
  User.create({ ...data, password: await hashPassword(data.password) });

module.exports = { createUser };
