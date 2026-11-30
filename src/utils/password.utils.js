const bcrypt = require("bcryptjs");

const SALT_ROUNDS = 10;

// Compared against when there is no stored hash (unknown email), so that case takes as
// long as a wrong password and the response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("dummy-password", SALT_ROUNDS);

const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

const comparePassword = (password, hash) => bcrypt.compare(password, hash ?? DUMMY_HASH);

module.exports = { hashPassword, comparePassword };
