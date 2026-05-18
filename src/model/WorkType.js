const mongoose = require("mongoose");

const workTypeSchema = new mongoose.Schema(
  {
    workTypeName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const WorkTypeModel = mongoose.model("WorkType", workTypeSchema);

module.exports = WorkTypeModel;
