const express = require("express");
const {
  registerCustomer,
  registerAgency,
  registerMerchant,
  loginUser,
  getProfile,
  createEmployee,
} = require("../controller/user.controller");
const isAuth = require("../middleware/isAuth");

const router = express.Router();

router.post("/register/customer", registerCustomer);
router.post("/register/agency", registerAgency);
router.post("/register/merchant", registerMerchant);

router.post("/login", loginUser);
router.get("/me", isAuth, getProfile);
router.post("/employee", isAuth, createEmployee);

module.exports = router;
