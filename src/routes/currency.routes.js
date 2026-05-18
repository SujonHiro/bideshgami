const express = require("express");
const router = express.Router();
const CurrencyController = require("../controller/currency.controller");
const isAdmin = require("../middleware/isAdmin");

router.post("/", isAdmin, CurrencyController.createCurrency);
router.get("/", CurrencyController.getAllCurrencies);

module.exports = router;
