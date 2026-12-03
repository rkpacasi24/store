const AuthErrors = require("../errors/auth.errors");

// Lets the request through only if the session user has one of `roles`.
// Use it after verifyToken: router.post("/", verifyToken, requireRole(ROLE_ADMIN), ...)
const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      // The route was mounted without verifyToken: a server bug, not a session problem.
      console.error("ROLE_CHECK_WITHOUT_SESSION", req.method, req.originalUrl);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (!roles.includes(req.user.role)) {
      const error = AuthErrors.forbidden();
      return res.status(error.statusCode).json({ message: error.message });
    }

    return next();
  };

module.exports = { requireRole };
