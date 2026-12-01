const express = require("express");
const router = express.Router();
const PaymentMethodController = require("../controllers/paymentMethod.controller");
const { verifyToken } = require("../middlewares/auth.middleware");

router.get("/", verifyToken, PaymentMethodController.index);

module.exports = router;
