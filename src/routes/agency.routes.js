const express = require("express");
const router = express.Router();
const agencyController = require("../controller/admin/Agency.controller");
const isAuth = require("../middleware/isAuth");
const authorize = require("../middleware/authorize");

router.get("/", isAuth, authorize("agency:manage"), agencyController.getAllAgencies);
router.get("/pending", isAuth, authorize("agency:approve"), agencyController.getPendingAgencies);
router.patch("/:agencyId/approve", isAuth, authorize("agency:approve"), agencyController.approveAgency);
router.delete("/:agencyId/reject", isAuth, authorize("agency:approve"), agencyController.rejectAgency);

module.exports = router;
