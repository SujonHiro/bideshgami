const express = require("express");
const router = express.Router();
const {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
} = require("../controller/role.controller");
const isAuth = require("../middleware/isAuth");
const authorize = require("../middleware/authorize");

router.get("/", isAuth, authorize("role:manage"), getAllRoles);
router.get("/:id", isAuth, authorize("role:manage"), getRoleById);
router.post("/", isAuth, authorize("role:manage"), createRole);
router.put("/:id", isAuth, authorize("role:manage"), updateRole);
router.delete("/:id", isAuth, authorize("role:manage"), deleteRole);

module.exports = router;
