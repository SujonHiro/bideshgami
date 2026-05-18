const mongoose = require("mongoose");

const adsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    country: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Country",
      required: true,
    },
    typeOfWork: { type: mongoose.Schema.Types.ObjectId, ref: "WorkType" },
    companyName: { type: String },
    companyLocation: { type: String },
    banner: { type: String },
    selectionCategory: {
      type: String,
      enum: ["delegateInterview", "pushing", "cvSelection", "officeSelection"],
    },
    tradeOnVisa: { type: String },
    sponsorName: { type: String },
    typeOfVisa: { type: String },
    salary: { type: Number },
    currency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Currency",
    },
    iqmaExpress: { type: String },
    education: { type: [String] },
    foodExpress: { type: String },
    minAge: { type: Number },
    maxAge: { type: Number },

    workingHours: { type: Number },
    totalQuota: { type: Number },
    durationOfEmployment: { type: String },
    accommodationExpress: { type: String },
    gender: { type: [String] },
    packageInclude: { type: String },
    applicationDeadline: { type: Date },
    delegateDateDeadline: { type: Date },
    delegateionDate: { type: Date },
    requiredDocument: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AdsRequiredDocs",
        required: true,
      },
    ],
    requiredExp: { type: Number },
    basePrice: { type: Number },
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    customerPayableWithCM: { type: Number },
    agentPayableWithCM: { type: Number },
    approved: { type: Boolean, default: false },

    advanceAfterBeforePaymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
    afterBeforePaymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
    terms: {
      type: Boolean,
      required: true,
    },
    renewable: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
    },
  },
  { timestamps: true, versionKey: false },
);

const AdsModel = mongoose.model("Ads", adsSchema);
module.exports = AdsModel;
