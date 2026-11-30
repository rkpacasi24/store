const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { loginSchema } = require("../schemas/auth.schema");

router.post("/login", validate(loginSchema), AuthController.login);
router.get("/me", verifyToken, AuthController.me);

module.exports = router;
