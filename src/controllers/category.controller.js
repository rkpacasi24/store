const Joi = require("joi");
const { Op } = require("sequelize");
const { Category } = require("../models");
const categoryDecorator = require("../decorators/category.decorator");
const { isUniqueCategoryName } = require("../utils/category.utils");
const { formatJoiError } = require("../utils/error.utils");

exports.index = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.per_page) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const sort_by = req.query.sort_by || "created_at";
  const order = req.query.order?.toUpperCase() === "DESC" ? "DESC" : "ASC";
  const withoutPagination = req.query.withoutPagination === "1";

  try {
    const where = search ? { name: { [Op.like]: `%${search}%` } } : {};
    const validSortFields = ["name"];
    const sortField = validSortFields.includes(sort_by)
      ? sort_by
      : "created_at";
    const orderOption = [[sortField, order]];
    let categories, total;

    if (withoutPagination) {
      categories = await Category.findAll({ where });
      total = categories.length;
    } else {
      const result = await Category.findAndCountAll({
        where,
        limit,
        offset,
        order: orderOption,
      });
      categories = result.rows;
      total = result.count;
    }

    const response = {
      data: categories.map(categoryDecorator),
      total,
    };

    if (!withoutPagination) {
      response.current_page = page;
      response.per_page = limit;
      response.last_page = Math.ceil(total / limit);
    }

    res.status(200).json(response);
  } catch (error) {
    res
      .status(422)
      .json({ error: "Error fetching categories", details: error.message });
  }
};

exports.show = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByPk(id);

    if (!category)
      res.status(404).json({ message: `No query result for models category` });
    res.status(200).json({ data: categoryDecorator(category) });
  } catch (error) {
    res.status(422).json({ error: "Error fetching category", details: error.message  });
  }
};

exports.store = async (req, res) => {
  const categoryValidator = Joi.object({
    name: Joi.string().required().external(isUniqueCategoryName()),
  });
  try {
    const value = await categoryValidator.validateAsync(req.body, {
      abortEarly: false,
    });
    const newcategory = await Category.create(value);
    res.status(201).json({ data: categoryDecorator(newcategory) });
  } catch (error) {
    if (error.isJoi) {
      res.status(422).json(formatJoiError(error));
    }
    res
      .status(422)
      .json({ error: "Error creating category", details: error.message });
  }
};

exports.update = async (req, res) => {
  const { id } = req.params;
  const category = await Category.findByPk(id);
  if (!category) return res.status(404).json({ error: "category not found" });
  const categoryValidator = Joi.object({
    name: Joi.string().required().external(isUniqueCategoryName()),
  });

  try {
    const value = await categoryValidator.validateAsync(req.body, {
      abortEarly: false,
    });
    await Category.update(value, { where: { id } });
    res.status(200).json({ data: categoryDecorator(category) });
  } catch (error) {
    if (error.isJoi) {
      res.status(422).json(formatJoiError(error));
    }
    res
      .status(422)
      .json({ error: "Error updating category", details: error.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByPk(id);
    if (!category) res.status(404).json({ error: "category not found" });
    const categoryBackup = category;

    await Category.destroy({ where: { id } });
    res.status(201).json({ data: categoryDecorator(categoryBackup) });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error deleting category", details: err.message });
  }
};
