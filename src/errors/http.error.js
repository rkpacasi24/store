// An error that already knows the HTTP status it should answer with.
// Services throw it; controllers and middlewares turn it into the response.
// `details` is merged into the response body (e.g. the missing payment methods).
class HttpError extends Error {
  constructor(statusCode, message, details = {}) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = HttpError;
