const express = require("express");
const router = express.Router();
const agencyController = require("../controller/admin/Agency.controller");
const isAuth = require("../middleware/isAuth");
const isAdmin = require("../middleware/isAdmin");

router.get("/", isAuth, isAdmin, agencyController.getAllAgencies);
// router.post("/", agencyController.createAgency);
// router.get("/:id", agencyController.getAgencyById);
// router.put("/:id", agencyController.updateAgency);
// router.delete("/:id", agencyController.deleteAgency);

module.exports = router;
