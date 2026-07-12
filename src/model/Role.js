const mongoose = require("mongoose");
const { Schema } = mongoose;

const roleSchema = new Schema(
  {
    key: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    permissions: {
      type: [String],
      default: [],
    },
    isSystem: {
      type: Boolean,
      default: false,
    },
    scope: {
      type: String,
      enum: ["global", "agency"],
      default: "global",
    },
    orgId: {
      type: Schema.Types.ObjectId,
      ref: "Agency",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    isEditable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const Role = mongoose.model("Role", roleSchema);
module.exports = Role;
