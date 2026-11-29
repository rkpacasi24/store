const Joi = require("joi");
const { Op } = require("sequelize");
const { Product, Plan } = require("../models");
const productDecorator = require("../decorators/product.decorator");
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
    const where = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { price: { [Op.like]: `%${search}%` } },
      ];
    }

    const validSortFields = ["name", "price", "product_type"];
    const sortField = validSortFields.includes(sort_by)
      ? sort_by
      : "created_at";
    const orderOption = [[sortField, order]];
    let products, total;

    if (withoutPagination) {
      products = await Product.findAll({ where });
      total = products.length;
    } else {
      const result = await Product.findAndCountAll({
        where,
        limit,
        offset,
        order: orderOption,
      });
      products = result.rows;
      total = result.count;
    }

    const response = {
      data: products.map(productDecorator),
      total,
    };

    if (!withoutPagination) {
      response.current_page = page;
      response.per_page = limit;
      response.last_page = Math.ceil(total / limit);
    }

    res.status(200).json(response);
  } catch (err) {
    res
      .status(422)
      .json({ error: "Error fetching products", details: err.message });
  }
};

exports.show = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product)
      return res
        .status(404)
        .json({ message: `No query result for models product` });
    res.status(200).json({ data: productDecorator(product) });
  } catch (err) {
    res.status(422).json({ error: "Error fetching product" });
  }
};

exports.store = async (req, res) => {
  const productValidator = Joi.object({
    name: Joi.string().required(),
    description: Joi.string().optional().allow(""),
    base_price: Joi.number().greater(0).positive().optional(),
    price: Joi.number().greater(0).positive().required(),
    stock: Joi.number().required(),
  });
  try {
    const value = await productValidator.validateAsync(req.body, {
      abortEarly: false,
    });
    const newProduct = await Product.create(value);
    res.status(201).json(productDecorator(newProduct));
  } catch (error) {
    if (error.isJoi) {
      return res.status(422).json(formatJoiError(error));
    }
    res.status(422).json({ error: "Error creating product", error });
  }
};

exports.update = async (req, res) => {
  let { id } = req.params;
  id = parseInt(id);
  const productValidator = Joi.object({
    id: Joi.any(),
    name: Joi.string().required().external(isUniqueProductName(id)),
    description: Joi.string().optional().allow(""),
    base_price: Joi.number().greater(0).required(),
    price: Joi.number().greater(0).required(),
    stock: Joi.number().required(),
  });

  let value;
  try {
    value = await productValidator.validateAsync(req.body, {
      abortEarly: false,
    });
  } catch (validationError) {
    return res.status(422).json(formatJoiError(validationError));
  }

  try {
    const { plan, product_type } = value;

    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    if (product.dataValues.product_type !== product_type) {
      return res.status(400).json({
        message: `The product type cannot be changed. It must remain ${product.product_type}.`,
      });
    }

    await product.update(value);

    if (value.product_type === "PLAN" && plan) {
      const existingPlan = await product.getPlan();
      if (!existingPlan) {
        return res
          .status(404)
          .json({ error: "Related plan not found for this product." });
      }
      const formattedPlan = {
        ...plan,
        days: JSON.stringify(plan.days),
        plan_time_ranges: JSON.stringify(plan.plan_time_ranges),
        product_id: product.id,
      };
      await existingPlan.update(formattedPlan);
    }

    const productWithPlan = await Product.findByPk(product.id, {
      include: { model: Plan, as: "plan" },
    });

    res.status(201).json(productDecorator(productWithPlan));
  } catch (err) {
    console.error(err);
    res
      .status(422)
      .json({ error: "Error updating product", details: err.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, {
      include: {
        model: Plan,
        as: "plan",
      },
    });
    if (!product) return res.status(404).json({ error: "Product not found" });
    const productBackup = product;

    if (product.product_type === "PLAN" && product.plan) {
      await Plan.destroy({ where: { product_id: product.id } });
    }

    await product.destroy();
    res.status(201).json({ data: productDecorator(productBackup) });
  } catch (err) {
    res
      .status(422)
      .json({ error: "Error deleting product", details: err.message });
  }
};
