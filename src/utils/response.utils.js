const HttpError = require("../errors/http.error");
const { formatJoiError } = require("./error.utils");

// Turns an error thrown by a controller or service into its response.
// HttpError carries its own status; anything else is logged and answered with 500.
const sendError = (res, error, fallbackMessage, logTag) => {
  if (error?.isJoi) return res.status(422).json(formatJoiError(error));
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ message: error.message, ...error.details });
  }
  console.error(logTag || "UNEXPECTED_ERROR", error);
  return res.status(500).json({ message: fallbackMessage });
};

module.exports = { sendError };
