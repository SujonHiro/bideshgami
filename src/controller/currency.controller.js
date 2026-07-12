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
    console.error("Error creating currency:", error);
    res.status(400).json({ message: "Error creating currency" });
  }
};

const getAllCurrencies = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [currencies, total] = await Promise.all([
      Currency.find().skip(skip).limit(limit).sort({ name: 1 }),
      Currency.countDocuments(),
    ]);

    res.status(200).json({
      currencies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching currencies:", error);
    res.status(500).json({ message: "Error fetching currencies" });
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
    console.error("Error fetching currency:", error);
    res.status(500).json({ message: "Error fetching currency" });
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
    console.error("Error updating currency:", error);
    res.status(500).json({ message: "Error updating currency" });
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
    console.error("Error deleting currency:", error);
    res.status(500).json({ message: "Error deleting currency" });
  }
};

module.exports = {
  createCurrency,
  getAllCurrencies,
  getCurrencyById,
  updateCurrency,
  deleteCurrency,
};
