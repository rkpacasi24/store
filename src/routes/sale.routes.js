const express = require("express");
const router = express.Router();
const SaleController = require("../controllers/sale.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { requireIntegerParams } = require("../middlewares/params.middleware");
const { validate, validateQuery } = require("../middlewares/validate.middleware");
const { storeSaleSchema, voidSaleSchema } = require("../schemas/sale.schema");
const { listVoidedSalesSchema } = require("../schemas/list.schema");

router.use(verifyToken);

// The sale goes to the open shift of the session user (403 SHIFT_REQUIRED without one).
router.post("/", validate(storeSaleSchema), SaleController.store);
router.get("/voided", validateQuery(listVoidedSalesSchema), SaleController.voided);
router.get("/:id", requireIntegerParams("id"), SaleController.show);
router.put("/:id/void", requireIntegerParams("id"), validate(voidSaleSchema), SaleController.void);

module.exports = router;
