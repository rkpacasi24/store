const jwt = require("jsonwebtoken");
const config = require("../config/config");

// Signs the session token of `user` and returns it with its expiration date.
const signToken = (user) => {
  const token = jwt.sign({ id: user.id, role: user.role }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
  const { exp } = jwt.decode(token);
  return { token, expiresAt: new Date(exp * 1000).toISOString() };
};

// Returns the payload of a valid token, or null when it is invalid or expired.
const readToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch {
    return null;
  }
};

// Takes the token out of an "Authorization: Bearer <token>" header, or null.
const extractBearerToken = (header = "") => {
  const [scheme, token] = header.split(" ");
  return scheme === "Bearer" && token ? token : null;
};

module.exports = { signToken, readToken, extractBearerToken };
