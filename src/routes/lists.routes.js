const express = require("express");
const router = express.Router();

const listController = require("../controller/admin/lists.controller");
const isAuth = require("../middleware/isAuth");
const authorize = require("../middleware/authorize");

router.get("/categories", listController.getAllCategory);
router.post("/categories", isAuth, authorize("category:manage"), listController.createCategory);

router.get("/countries", listController.getAllCountries);
router.post("/countries", isAuth, authorize("country:create"), listController.createCountry);

router.get("/workTypes", listController.getAllWorkType);
router.post("/workTypes", isAuth, authorize("worktype:manage"), listController.createWorkType);

router.get("/documents", listController.getDocuments);
router.post("/documents", isAuth, authorize("document:manage"), listController.createReqDocument);

module.exports = router;
