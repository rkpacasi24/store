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

// Same for the query string. Express 5 makes req.query a getter, so the clean
// value goes to req.validatedQuery instead.
const validateQuery = (schema) => async (req, res, next) => {
  try {
    req.validatedQuery = await schema.validateAsync(req.query ?? {}, { abortEarly: false });
    return next();
  } catch (error) {
    if (error.isJoi) return res.status(422).json(formatJoiError(error));
    return next(error);
  }
};

module.exports = { validate, validateQuery };
