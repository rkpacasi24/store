const ProductService = require("../services/product.service");
const productDecorator = require("../decorators/product.decorator");
const { sendError } = require("../utils/response.utils");
const { parsePagination, paginated } = require("../utils/pagination.utils");

exports.index = async (req, res) => {
  try {
    const query = req.validatedQuery;
    const { page, limit, offset } = parsePagination(query, 10);
    const { rows, count } = await ProductService.listProducts(query, { limit, offset });
    const data = rows.map(productDecorator);
    // The whole catalog: no pages to describe.
    if (query.withoutPagination) return res.status(200).json({ data, total: count });
    return res.status(200).json(paginated({ data, total: count, page, limit }));
  } catch (error) {
    return sendError(res, error, "Error fetching products", "PRODUCT_INDEX_FAILED");
  }
};

exports.show = async (req, res) => {
  try {
    const product = await ProductService.showProduct(Number(req.params.id));
    return res.status(200).json({ data: productDecorator(product) });
  } catch (error) {
    return sendError(res, error, "Error fetching the product", "PRODUCT_SHOW_FAILED");
  }
};

exports.store = async (req, res) => {
  try {
    const product = await ProductService.createProduct(req.body);
    return res.status(201).json({ data: productDecorator(product) });
  } catch (error) {
    return sendError(res, error, "Error creating the product", "PRODUCT_CREATE_FAILED");
  }
};

exports.update = async (req, res) => {
  try {
    const product = await ProductService.updateProduct(Number(req.params.id), req.body);
    return res.status(200).json({ data: productDecorator(product) });
  } catch (error) {
    return sendError(res, error, "Error updating the product", "PRODUCT_UPDATE_FAILED");
  }
};

exports.destroy = async (req, res) => {
  try {
    const product = await ProductService.deactivateProduct(Number(req.params.id));
    return res.status(200).json({ data: productDecorator(product) });
  } catch (error) {
    return sendError(res, error, "Error deactivating the product", "PRODUCT_DEACTIVATE_FAILED");
  }
};

exports.restore = async (req, res) => {
  try {
    const product = await ProductService.restoreProduct(Number(req.params.id));
    return res.status(200).json({ data: productDecorator(product) });
  } catch (error) {
    return sendError(res, error, "Error reactivating the product", "PRODUCT_RESTORE_FAILED");
  }
};
