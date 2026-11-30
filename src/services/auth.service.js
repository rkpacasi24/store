const { User } = require("../models");
const AuthErrors = require("../errors/auth.errors");
const { comparePassword } = require("../utils/password.utils");
const { signToken, readToken } = require("../utils/token.utils");

// Checks the credentials and opens a session: returns the user and its token.
const login = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });
  const passwordMatches = await comparePassword(password, user?.password);

  // Same error for an unknown email and a wrong password.
  if (!user || !passwordMatches) throw AuthErrors.invalidCredentials();

  return { user, ...signToken(user) };
};

// The user behind a token. Read from the database on every request, so a user that
// was deleted loses access right away instead of when the token expires.
const getSessionUser = async (token) => {
  if (!token) throw AuthErrors.missingToken();

  const payload = readToken(token);
  if (!payload) throw AuthErrors.invalidToken();

  const user = await User.findByPk(payload.id);
  if (!user) throw AuthErrors.invalidToken();

  return user;
};

module.exports = { login, getSessionUser };
