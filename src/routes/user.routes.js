const express = require("express");
const router = express.Router();
const UserController = require("../controllers/user.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { requireRole } = require("../middlewares/role.middleware");
const { requireIntegerParams } = require("../middlewares/params.middleware");
const { validate, validateQuery } = require("../middlewares/validate.middleware");
const { createUserSchema, updateUserSchema, listUsersSchema } = require("../schemas/user.schema");
const { ROLE_ADMIN } = require("../constants/roles");

router.use(verifyToken, requireRole(ROLE_ADMIN));

router.get("/", validateQuery(listUsersSchema), UserController.index);
router.post("/", validate(createUserSchema), UserController.store);
router.get("/:id", requireIntegerParams("id"), UserController.show);
router.put("/:id", requireIntegerParams("id"), validate(updateUserSchema), UserController.update);
router.delete("/:id", requireIntegerParams("id"), UserController.destroy);
router.put("/:id/restore", requireIntegerParams("id"), UserController.restore);

module.exports = router;
