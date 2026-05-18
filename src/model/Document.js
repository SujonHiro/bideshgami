const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
  },
  { timestamps: true, versionKey: false }
);

const Document = mongoose.model("Document", DocumentSchema);

module.exports = Document;
