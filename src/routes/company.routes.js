const express = require("express");
const router = express.Router();
const CompanyController = require("../controllers/company.controller");

router.get("/", CompanyController.index);
router.post("/", CompanyController.store);
router.get("/:id", CompanyController.show);
router.put("/:id", CompanyController.update);
router.delete("/:id", CompanyController.destroy);

module.exports = router;
