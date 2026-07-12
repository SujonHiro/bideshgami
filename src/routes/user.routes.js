const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  registerCustomer,
  registerAgency,
  registerMerchant,
  getProfile,
  createEmployee,
} = require("../controller/user.controller");
const isAuth = require("../middleware/isAuth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const {
  registerCustomerSchema,
  registerAgencySchema,
  registerMerchantSchema,
  employeeSchema,
} = require("../validators/auth.validators");

const router = express.Router();

router.post("/register/customer", validate(registerCustomerSchema), registerCustomer);
router.post("/register/agency", validate(registerAgencySchema), registerAgency);
router.post("/register/merchant", validate(registerMerchantSchema), registerMerchant);

router.get("/me", isAuth, getProfile);
router.post("/employee", isAuth, authorize("team:manage"), validate(employeeSchema), createEmployee);

module.exports = router;
