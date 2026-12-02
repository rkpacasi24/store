const UserService = require("../services/user.service");
const userDecorator = require("../decorators/user.decorator");
const { sendError } = require("../utils/response.utils");
const { parsePagination, paginated } = require("../utils/pagination.utils");

exports.index = async (req, res) => {
  try {
    const query = req.validatedQuery;
    const { page, limit, offset } = parsePagination(query, 10);
    const { rows, count } = await UserService.listUsers(query, { limit, offset });
    return res.status(200).json(paginated({ data: rows.map(userDecorator), total: count, page, limit }));
  } catch (error) {
    return sendError(res, error, "Error fetching users", "USER_INDEX_FAILED");
  }
};

exports.show = async (req, res) => {
  try {
    const user = await UserService.findUser(Number(req.params.id));
    return res.status(200).json({ data: userDecorator(user) });
  } catch (error) {
    return sendError(res, error, "Error fetching the user", "USER_SHOW_FAILED");
  }
};

exports.store = async (req, res) => {
  try {
    const user = await UserService.createUser(req.body);
    return res.status(201).json({ data: userDecorator(user) });
  } catch (error) {
    return sendError(res, error, "Error creating the user", "USER_CREATE_FAILED");
  }
};

exports.update = async (req, res) => {
  try {
    const user = await UserService.updateUser(req.user, Number(req.params.id), req.body);
    return res.status(200).json({ data: userDecorator(user) });
  } catch (error) {
    return sendError(res, error, "Error updating the user", "USER_UPDATE_FAILED");
  }
};

exports.destroy = async (req, res) => {
  try {
    const user = await UserService.deactivateUser(req.user, Number(req.params.id));
    return res.status(200).json({ data: userDecorator(user) });
  } catch (error) {
    return sendError(res, error, "Error deactivating the user", "USER_DEACTIVATE_FAILED");
  }
};

exports.restore = async (req, res) => {
  try {
    const user = await UserService.restoreUser(Number(req.params.id));
    return res.status(200).json({ data: userDecorator(user) });
  } catch (error) {
    return sendError(res, error, "Error reactivating the user", "USER_RESTORE_FAILED");
  }
};
