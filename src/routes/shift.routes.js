const express = require("express");
const router = express.Router();
const ShiftController = require("../controllers/shift.controller");
const ShiftExpenseController = require("../controllers/shiftExpense.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { requireIntegerParams } = require("../middlewares/params.middleware");
const { validate, validateQuery } = require("../middlewares/validate.middleware");
const { openShiftSchema, closeShiftSchema, shiftExpenseSchema } = require("../schemas/shift.schema");
const { listShiftsSchema, listShiftSalesSchema } = require("../schemas/list.schema");

// Every role works with a cash shift. Who sees what is decided in shift.service:
// ADMIN every shift, SELLER only their own; only the owner operates a shift.
router.use(verifyToken);

router.post("/open", validate(openShiftSchema), ShiftController.open);
router.get("/active", ShiftController.active);
router.get("/", validateQuery(listShiftsSchema), ShiftController.index);
router.get("/:id", requireIntegerParams("id"), ShiftController.show);
router.post("/:id/close", requireIntegerParams("id"), validate(closeShiftSchema), ShiftController.close);
router.get("/:id/sales", requireIntegerParams("id"), validateQuery(listShiftSalesSchema), ShiftController.sales);

router.get("/:id/expenses", requireIntegerParams("id"), ShiftExpenseController.index);
router.post("/:id/expenses", requireIntegerParams("id"), validate(shiftExpenseSchema), ShiftExpenseController.store);
router.delete("/:id/expenses/:expenseId", requireIntegerParams("id", "expenseId"), ShiftExpenseController.destroy);

module.exports = router;
