const HttpError = require("./http.error");

module.exports = {
  notFound: () => new HttpError(404, "User not found"),
  emailTaken: () =>
    new HttpError(409, "The email is already registered", {
      errors: { email: ["The email is already registered."] },
    }),
  alreadyInactive: () => new HttpError(409, "The user is already inactive"),
  alreadyActive: () => new HttpError(409, "The user is already active"),
  inactive: () => new HttpError(409, "Reactivate the user before editing it"),
  selfDeactivate: () => new HttpError(403, "You cannot deactivate your own user"),
  selfRoleChange: () => new HttpError(403, "You cannot change your own role"),
  hasOpenShift: () =>
    new HttpError(409, "The user has an open cash shift: it must be closed first", {
      code: "USER_HAS_OPEN_SHIFT",
    }),
};
