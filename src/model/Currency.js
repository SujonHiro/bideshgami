const mongoose = require("mongoose");

const CurrencySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    symbol: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    flag: {
      type: String,
      required: true,
    },
    decimalPlaces: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true, versionKey: false }
);

const Currency = mongoose.model("Currency", CurrencySchema);

module.exports = Currency;
