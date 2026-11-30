const HttpError = require("./http.error");

// Every auth failure of the API, in one place, so the messages stay consistent.
module.exports = {
  invalidCredentials: () => new HttpError(401, "Invalid credentials"),
  missingToken: () => new HttpError(401, "No token provided"),
  invalidToken: () => new HttpError(401, "Invalid token"),
  forbidden: () => new HttpError(403, "User not allowed"),
};
