const mongoose = require("mongoose");
const { Schema } = mongoose;

const merchantSchema = new Schema(
  {
    // Link back to the core User model
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    gender: {
      type: String,
      required: true,
    },
    agentShopName: {
      type: String,
      trim: true,
    },
    agentShopAddress: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    approved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Merchant = mongoose.model("Merchant", merchantSchema);
module.exports = Merchant;
