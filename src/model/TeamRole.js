const mongoose = require("mongoose");
const { Schema } = mongoose;

const teamRoleSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // List of permission strings, e.g., ['create_ads', 'delete_users']
    permissions: {
      type: [String],
      required: true,
    },
    // The Admin or Agency user who created this role
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Flag to protect system-level roles (like the base agency role) from being edited
    isSystemRole: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Ensure that a user cannot create two roles with the same name
teamRoleSchema.index({ name: 1, createdBy: 1 }, { unique: true });

const TeamRole = mongoose.model("TeamRole", teamRoleSchema);
module.exports = TeamRole;
