const Joi = require("joi");
const { Op } = require("sequelize");
const { Company } = require("../models");
const companyDecorator = require("../decorators/company.decorator");
const { isUniqueCompanyName } = require("../utils/company.utils");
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
    let companies, total;

    if (withoutPagination) {
      companies = await Company.findAll({ where });
      console.log(companies);
      total = companies.length;
    } else {
      const result = await Company.findAndCountAll({
        where,
        limit,
        offset,
        order: orderOption,
      });
      companies = result.rows;
      total = result.count;
    }

    const response = {
      data: companies.map(companyDecorator),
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
      .json({ error: "Error fetching companies", details: error.message });
  }
};

exports.show = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await Company.findByPk(id);

    if (!company)
      return res
        .status(404)
        .json({ message: `No query result for models company` });
    return res.status(200).json({ data: companyDecorator(company) });
  } catch (error) {
    return res
      .status(422)
      .json({ error: "Error fetching company", details: error.message });
  }
};

exports.store = async (req, res) => {
  const companyValidator = Joi.object({
    name: Joi.string().required().external(isUniqueCompanyName()),
  });
  try {
    const value = await companyValidator.validateAsync(req.body, {
      abortEarly: false,
    });
    const newcompany = await Company.create(value);
    console.log(newcompany);

   return res.status(201).json({ data: companyDecorator(newcompany) });
  } catch (error) {
    if (error.isJoi) {
      return res.status(422).json(formatJoiError(error));
    }
    return res
      .status(422)
      .json({ error: "Error creating company", details: error.message });
  }
};

exports.update = async (req, res) => {
  let { id } = req.params;
  id = parseInt(id);
  const company = await Company.findByPk(id);
  if (!company) return res.status(404).json({ error: "company not found" });
  const companyValidator = Joi.object({
    name: Joi.string().required().external(isUniqueCompanyName(id)),
  });

  try {
    const value = await companyValidator.validateAsync(req.body, {
      abortEarly: false,
    });
    await company.update(value, { where: { id } });
    return res.status(200).json({ data: companyDecorator(company) });
  } catch (error) {
    if (error.isJoi) {
      return res.status(422).json(formatJoiError(error));
    }
    return res
      .status(422)
      .json({ error: "Error updating company", details: error.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await Company.findByPk(id);
    if (!company) res.status(404).json({ error: "company not found" });
    const companyBackup = company;

    await Company.destroy({ where: { id } });
    return res.status(201).json({ data: companyDecorator(companyBackup) });
  } catch (err) {
    return res
      .status(500)
      .json({ error: "Error deleting company", details: err.message });
  }
};
