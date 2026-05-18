const mongoose = require("mongoose");
const { Schema } = mongoose;

const agencySchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    agencyName: {
      type: String,
      required: true,
    },
    designation: {
      type: String,
      required: true,
    },
    agencyType: {
      type: String,
      enum: ["Recruiting", "Hajj", "Student"],
      required: true,
    },
    agencyAddress: {
      type: String,
      required: true,
    },
    licenseNumber: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    // Bank Details
    bankName: { type: String },
    accountName: { type: String },
    accountNumber: { type: String },
    branchName: { type: String },
    routingNumber: { type: String },

    // Status
    approved: {
      type: Boolean,
      default: false,
    },
    // Document Uploads
    companyPhoto: { type: String },
    uploadNID: { type: String },
    uploadTradeLicence: { type: String },
    uploadHLOrRL: { type: String }, // Hajj License or Recruiting License
    uploadCivilAviationLicence: { type: String },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Agency = mongoose.model("Agency", agencySchema);
module.exports = Agency;
