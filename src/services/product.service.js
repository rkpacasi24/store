const { Op } = require("sequelize");
const { sequelize, Product, Category } = require("../models");
const ProductErrors = require("../errors/product.errors");

// paranoid: false — a product whose category was deleted still shows its name.
const withCategory = { model: Category, attributes: ["id", "name"], paranoid: false };

// Inactive products count too: reactivating one must never leave two with the same name.
const assertNameFree = async (name, exceptId = null, transaction) => {
  const where = { name, ...(exceptId && { id: { [Op.ne]: exceptId } }) };
  const taken = await Product.findOne({ where, paranoid: false, attributes: ["id"], transaction });
  if (taken) throw ProductErrors.nameTaken();
};

const assertCategoryExists = async (categoryId, transaction) => {
  if (categoryId === null || categoryId === undefined) return;
  const category = await Category.findByPk(categoryId, { attributes: ["id"], transaction });
  if (!category) throw ProductErrors.categoryNotFound();
};

const findProduct = async (id, { transaction, lock } = {}) => {
  const product = await Product.findByPk(id, {
    paranoid: false,
    transaction,
    ...(lock && { lock: transaction.LOCK.UPDATE }),
  });
  if (!product) throw ProductErrors.notFound();
  return product;
};

// With its category, for the responses.
const loadProduct = (id, transaction) =>
  Product.findByPk(id, { paranoid: false, include: [withCategory], transaction });

const listProducts = async ({ search, category_id, trashed, withoutPagination, sort_by, order }, { limit, offset }) => {
  const where = {};
  if (search) where.name = { [Op.like]: `%${search}%` };
  if (category_id) where.category_id = category_id;
  if (trashed === "only") where.deleted_at = { [Op.ne]: null };

  const query = {
    where,
    include: [withCategory],
    paranoid: !trashed,
    order: [
      [sort_by, order],
      ["id", order],
    ],
  };

  if (withoutPagination) {
    const rows = await Product.findAll(query);
    return { rows, count: rows.length };
  }
  return Product.findAndCountAll({ ...query, limit, offset });
};

// `data` must already be validated with createProductSchema.
const createProduct = (data) =>
  sequelize.transaction(async (transaction) => {
    await assertNameFree(data.name, null, transaction);
    await assertCategoryExists(data.category_id, transaction);
    const product = await Product.create(data, { transaction });
    return loadProduct(product.id, transaction);
  });

const updateProduct = (id, data) =>
  sequelize.transaction(async (transaction) => {
    const product = await findProduct(id, { transaction, lock: true });
    if (product.deleted_at) throw ProductErrors.inactive();

    if (data.name !== undefined && data.name !== product.name) {
      await assertNameFree(data.name, product.id, transaction);
    }
    if (data.category_id !== undefined && data.category_id !== product.category_id) {
      await assertCategoryExists(data.category_id, transaction);
    }

    await product.update(data, { transaction });
    return loadProduct(product.id, transaction);
  });

// Soft delete: past sales keep pointing at the product, and the sale screen stops offering it.
const deactivateProduct = (id) =>
  sequelize.transaction(async (transaction) => {
    const product = await findProduct(id, { transaction, lock: true });
    if (product.deleted_at) throw ProductErrors.alreadyInactive();
    await product.destroy({ transaction });
    return loadProduct(product.id, transaction);
  });

const restoreProduct = (id) =>
  sequelize.transaction(async (transaction) => {
    const product = await findProduct(id, { transaction, lock: true });
    if (!product.deleted_at) throw ProductErrors.alreadyActive();
    await product.restore({ transaction });
    return loadProduct(product.id, transaction);
  });

const showProduct = async (id) => {
  const product = await loadProduct(id);
  if (!product) throw ProductErrors.notFound();
  return product;
};

module.exports = { listProducts, showProduct, createProduct, updateProduct, deactivateProduct, restoreProduct };
