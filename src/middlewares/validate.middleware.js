const { formatJoiError } = require("../utils/error.utils");

// Validates req.body with `schema` and replaces it with the clean value.
// Usage: router.post("/login", validate(loginSchema), AuthController.login)
const validate = (schema) => async (req, res, next) => {
  try {
    req.body = await schema.validateAsync(req.body ?? {}, { abortEarly: false });
    return next();
  } catch (error) {
    if (error.isJoi) return res.status(422).json(formatJoiError(error));
    return next(error);
  }
};

module.exports = { validate };
