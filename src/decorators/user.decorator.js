// Shape the front expects for the session user. Never includes the password.
const userDecorator = (user) => ({
  id: String(user.id),
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.deleted_at ? "INACTIVE" : "ACTIVE",
  mustChangePassword: Boolean(user.must_change_password),
});

module.exports = userDecorator;
