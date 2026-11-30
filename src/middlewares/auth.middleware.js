const AuthService = require("../services/auth.service");
const HttpError = require("../errors/http.error");
const { extractBearerToken } = require("../utils/token.utils");

// Loads the session user into req.user, or answers 401.
const verifyToken = async (req, res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization);
    req.user = await AuthService.getSessionUser(token);
    return next();
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    // The token may be fine and only the database failed: a 401 here would log the user out.
    console.error("SESSION_CHECK_FAILED", error);
    return res.status(503).json({ message: "Service unavailable" });
  }
};

module.exports = { verifyToken };
