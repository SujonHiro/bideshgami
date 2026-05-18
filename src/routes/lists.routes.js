const express = require("express");
const router = express.Router();

const listController = require("../controller/admin/lists.controller");
const isAdmin = require("../middleware/isAdmin");
const isAuth = require("../middleware/isAuth");
const checkPermission = require("../middleware/checkPermission");

router.post("/categories", isAuth, isAdmin, listController.createCategory);

router.get("/categories", listController.getAllCategory);

router.post(
  "/countries",
  isAuth,
  checkPermission("create_country"),

  listController.createCountry,
);
router.get("/countries", listController.getAllCountries);

router.post("/workTypes", isAuth, isAdmin, listController.createWorkType);

router.get("/workTypes", listController.getAllWorkType);

router.post("/documents", isAuth, isAdmin, listController.createReqDocument);
router.get("/documents", listController.getDocuments);

module.exports = router;
