const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    commisionType: {
      type: String,
      enum: ["percentage", "flat"],
      required: true,
      trim: true,
    },
    cmValueCustomer: {
      type: Number,
      required: true,
      min: 0,
    },
    cmValueAgent: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const CategoryModel = mongoose.model("Category", categorySchema);

module.exports = CategoryModel;
