const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ads", // এই Payment কোন Ad এর সাথে linked
      required: true,
    },
    paymentType: {
      type: String,
      enum: ["advanceAfterBefore", "AfterBefore"],
      required: true,
    },
    advanceAfterBefore: {
      advancePayment: {
        amount: { type: Number, default: 0 },
        customerPayable: { type: Number, default: 0 },
        agentPayable: { type: Number, default: 0 },
      },

      afterVisaPayment: {
        amount: { type: Number, default: 0 },
        customerPayable: { type: Number, default: 0 },
        agentPayable: { type: Number, default: 0 },
      },
      beforeFlightPayment: {
        amount: { type: Number, default: 0 },
        customerPayable: { type: Number, default: 0 },
        agentPayable: { type: Number, default: 0 },
      },
      totalAmount: {
        amount: { type: Number, default: 0 },
        customerPayable: { type: Number, default: 0 },
        agentPayable: { type: Number, default: 0 },
      },
    },
    AfterBefore: {
      afterVisaOnly: {
        amount: { type: Number, default: 0 },
        customerPayable: { type: Number, default: 0 },
        agentPayable: { type: Number, default: 0 },
      },
      beforeFlightOnly: {
        amount: { type: Number, default: 0 },
        customerPayable: { type: Number, default: 0 },
        agentPayable: { type: Number, default: 0 },
      },
      totalOnly: {
        amount: { type: Number, default: 0 },
        customerPayable: { type: Number, default: 0 },
        agentPayable: { type: Number, default: 0 },
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);
paymentSchema.pre("save", function (next) {
  if (this.paymentType === "advanceAfterBefore") {
    this.AfterBefore = undefined;
  } else if (this.paymentType === "AfterBefore") {
    this.advanceAfterBefore = undefined;
  }
  next();
});

const PaymentModel = mongoose.model("Payment", paymentSchema);
module.exports = PaymentModel;
