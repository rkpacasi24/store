const { Op, UniqueConstraintError } = require("sequelize");
const { sequelize, User, Shift } = require("../models");
const UserErrors = require("../errors/user.errors");
const { hashPassword } = require("../utils/password.utils");
const { SHIFT_STATUS_OPEN } = require("../constants/sales");

const assertEmailFree = async (email, exceptId = null, transaction) => {
  const where = { email, ...(exceptId && { id: { [Op.ne]: exceptId } }) };
  const taken = await User.findOne({ where, paranoid: false, transaction });
  if (taken) throw UserErrors.emailTaken();
};

const withEmailConflict = async (fn) => {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw UserErrors.emailTaken();
    throw error;
  }
};

const findUser = async (id, { transaction, lock } = {}) => {
  const user = await User.findByPk(id, {
    paranoid: false,
    transaction,
    ...(lock && { lock: transaction.LOCK.UPDATE }),
  });
  if (!user) throw UserErrors.notFound();
  return user;
};

// Creates a user; `data` must already be validated with createUserSchema.
const createUser = (data) =>
  withEmailConflict(async () => {
    await assertEmailFree(data.email);
    return User.create({ ...data, password: await hashPassword(data.password) });
  });

const listUsers = async ({ search, role, trashed, sort_by, order }, { limit, offset }) => {
  const where = {};
  if (search) {
    where[Op.or] = [{ name: { [Op.like]: `%${search}%` } }, { email: { [Op.like]: `%${search}%` } }];
  }
  if (role) where.role = role;
  if (trashed === "only") where.deleted_at = { [Op.ne]: null };

  return User.findAndCountAll({
    where,
    paranoid: !trashed,
    order: [
      [sort_by, order],
      ["id", order],
    ],
    limit,
    offset,
  });
};

const updateUser = (actor, id, data) =>
  withEmailConflict(() =>
    sequelize.transaction(async (transaction) => {
      const user = await findUser(id, { transaction, lock: true });
      if (user.deleted_at) throw UserErrors.inactive();

      // Without this an ADMIN could lock themselves out of the admin panel. It also keeps
      // an active ADMIN: only an ADMIN gets here, and never about their own user.
      if (data.role !== undefined && data.role !== user.role && user.id === actor.id) {
        throw UserErrors.selfRoleChange();
      }
      if (data.email !== undefined && data.email !== user.email) {
        await assertEmailFree(data.email, user.id, transaction);
      }

      const changes = { ...data };
      if (data.password !== undefined) changes.password = await hashPassword(data.password);
      return user.update(changes, { transaction });
    })
  );

// Soft delete: sales and shifts keep pointing at the user, and AuthService stops
// accepting their token on the next request.
const deactivateUser = (actor, id) =>
  sequelize.transaction(async (transaction) => {
    const user = await findUser(id, { transaction, lock: true });
    if (user.deleted_at) throw UserErrors.alreadyInactive();
    if (user.id === actor.id) throw UserErrors.selfDeactivate();

    // Only the owner can close a shift, so an inactive user's shift would stay open forever.
    const openShift = await Shift.findOne({
      where: { user_id: user.id, status: SHIFT_STATUS_OPEN },
      attributes: ["id"],
      transaction,
    });
    if (openShift) throw UserErrors.hasOpenShift();

    await user.destroy({ transaction });
    return user;
  });

const restoreUser = (id) =>
  sequelize.transaction(async (transaction) => {
    const user = await findUser(id, { transaction, lock: true });
    if (!user.deleted_at) throw UserErrors.alreadyActive();
    await user.restore({ transaction });
    return user;
  });

module.exports = { createUser, findUser, listUsers, updateUser, deactivateUser, restoreUser };
