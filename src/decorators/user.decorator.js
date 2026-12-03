// Shape the front expects for a user (session user and admin list). Never includes the password.
// Soft delete is the only state: deletedAt is null while the user is active.
const userDecorator = (user) => ({
  id: String(user.id),
  name: user.name,
  email: user.email,
  role: user.role,
  mustChangePassword: Boolean(user.must_change_password),
  createdAt: user.created_at,
  deletedAt: user.deleted_at ?? null,
});

module.exports = userDecorator;
