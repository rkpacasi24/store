// An error that already knows the HTTP status it should answer with.
// Services throw it; controllers and middlewares turn it into the response.
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = HttpError;
