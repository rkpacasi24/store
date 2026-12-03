const express = require("express");
const router = express.Router();
const ProductController = require("../controllers/product.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { requireRole } = require("../middlewares/role.middleware");
const { requireIntegerParams } = require("../middlewares/params.middleware");
const { validate, validateQuery } = require("../middlewares/validate.middleware");
const { createProductSchema, updateProductSchema, listProductsSchema } = require("../schemas/product.schema");
const { ROLE_ADMIN } = require("../constants/roles");

// Every role reads the catalog (the sale screen needs it); only ADMIN changes it.
router.use(verifyToken);
const adminOnly = requireRole(ROLE_ADMIN);

router.get("/", validateQuery(listProductsSchema), ProductController.index);
router.post("/", adminOnly, validate(createProductSchema), ProductController.store);
router.get("/:id", requireIntegerParams("id"), ProductController.show);
router.put("/:id", adminOnly, requireIntegerParams("id"), validate(updateProductSchema), ProductController.update);
router.delete("/:id", adminOnly, requireIntegerParams("id"), ProductController.destroy);
router.put("/:id/restore", adminOnly, requireIntegerParams("id"), ProductController.restore);

module.exports = router;
