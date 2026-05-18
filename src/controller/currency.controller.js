const Currency = require("../model/Currency");

const createCurrency = async (req, res) => {
  try {
    const { name, symbol, code, flag, decimalPlaces } = req.body;
    const currency = await Currency.create({
      name,
      symbol,
      code,
      flag,
      decimalPlaces,
    });
    res.status(201).json({
      message: "Successfully created",
      currency,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getAllCurrencies = async (req, res) => {
  try {
    const currencies = await Currency.find();
    res.status(200).json(currencies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCurrencyById = async (req, res) => {
  try {
    const currency = await Currency.findById(req.params.id);
    if (!currency) {
      return res.status(404).json({ message: "Currency not found" });
    }
    res.status(200).json(currency);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCurrency = async (req, res) => {
  try {
    const { name, code, flag, decimalPlaces } = req.body;
    const currency = await Currency.findByIdAndUpdate(
      req.params.id,
      { name, code, flag, decimalPlaces },
      { new: true }
    );
    if (!currency) {
      return res.status(404).json({ message: "Currency not found" });
    }
    res.status(200).json(currency);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCurrency = async (req, res) => {
  try {
    const currency = await Currency.findByIdAndDelete(req.params.id);
    if (!currency) {
      return res.status(404).json({ message: "Currency not found" });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCurrency,
  getAllCurrencies,
  getCurrencyById,
  updateCurrency,
  deleteCurrency,
};
