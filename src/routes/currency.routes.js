const express = require("express");
const router = express.Router();
const CurrencyController = require("../controller/currency.controller");
const isAuth = require("../middleware/isAuth");
const authorize = require("../middleware/authorize");

router.get("/", CurrencyController.getAllCurrencies);
router.post("/", isAuth, authorize("currency:manage"), CurrencyController.createCurrency);

module.exports = router;
