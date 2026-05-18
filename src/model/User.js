const mongoose = require("mongoose");
const { Schema } = mongoose;
const bcrypt = require("bcrypt");

// Ensure all possible profile models are registered for refPath
require("./Admin");
require("./Customer");
require("./Merchant");
require("./Agency");

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      default: "other",
    },
    role: {
      type: String,
      required: true,
      enum: [
        "admin",
        "admin_employee",
        "customer",
        "merchant",
        "agency",
        "agency_employee",
      ],
    },
    profile: {
      type: Schema.Types.ObjectId,
      refPath: "profileType",
    },
    profileType: {
      type: String,
      enum: ["Admin", "Customer", "Merchant", "Agency"],
    },
    teamRole: {
      type: Schema.Types.ObjectId,
      ref: "TeamRole",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);
module.exports = User;
