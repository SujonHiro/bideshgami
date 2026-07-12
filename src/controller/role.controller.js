const Role = require("../model/Role");
const { PERMISSION_LIST } = require("../config/permissions");
const { invalidateRole } = require("../services/token.service");

function isValidPermissions(permissions) {
  return Array.isArray(permissions) && permissions.every((p) => PERMISSION_LIST.includes(p));
}

const createRole = async (req, res) => {
  try {
    const creator = req.user;
    const { name, permissions } = req.body;

    if (!name || !permissions) {
      return res.status(400).json({
        success: false,
        message: "Role name and a list of permissions are required.",
      });
    }

    if (!isValidPermissions(permissions)) {
      return res.status(400).json({
        success: false,
        message: "One or more permissions are invalid.",
      });
    }

    const existingRole = await Role.findOne({ name, createdBy: creator._id });
    if (existingRole) {
      return res.status(400).json({
        success: false,
        message: `You have already created a role with the name "${name}".`,
      });
    }

    const orgId = creator.profileType === "Agency" ? creator.profile : null;

    const role = new Role({
      key: `custom:${new Role()._id.toString()}`,
      name,
      permissions,
      isSystem: false,
      isEditable: true,
      scope: orgId ? "agency" : "global",
      orgId,
      createdBy: creator._id,
    });

    await role.save();

    res.status(201).json({
      success: true,
      message: "Role created successfully.",
      data: role,
    });
  } catch (error) {
    console.error("Error creating role:", error);
    res.status(500).json({
      success: false,
      message: "Error creating role.",
    });
  }
};

const getAllRoles = async (req, res) => {
  try {
    const user = req.user;
    let filter = {};

    if (user.role !== "admin") {
      filter.createdBy = user._id;
    }

    const roles = await Role.find(filter)
      .populate("createdBy", "email")
      .populate("orgId", "agencyName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: roles,
    });
  } catch (error) {
    console.error("Error fetching roles:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching roles.",
    });
  }
};

const getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id)
      .populate("createdBy", "email")
      .populate("orgId", "agencyName");

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: role,
    });
  } catch (error) {
    console.error("Error fetching role:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching role.",
    });
  }
};

const updateRole = async (req, res) => {
  try {
    const { name, permissions } = req.body;

    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    if (role.isSystem || !role.isEditable) {
      return res.status(403).json({
        success: false,
        message: "System roles cannot be modified.",
      });
    }

    if (
      req.user.role !== "admin" &&
      role.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only modify roles you created.",
      });
    }

    if (permissions) {
      if (!isValidPermissions(permissions)) {
        return res.status(400).json({
          success: false,
          message: "One or more permissions are invalid.",
        });
      }
      role.permissions = permissions;
    }
    if (name) role.name = name;

    await role.save();

    await invalidateRole(role._id);

    res.status(200).json({
      success: true,
      message: "Role updated successfully.",
      data: role,
    });
  } catch (error) {
    console.error("Error updating role:", error);
    res.status(500).json({
      success: false,
      message: "Error updating role.",
    });
  }
};

const deleteRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    if (role.isSystem || !role.isEditable) {
      return res.status(403).json({
        success: false,
        message: "System roles cannot be deleted.",
      });
    }

    if (
      req.user.role !== "admin" &&
      role.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only delete roles you created.",
      });
    }

    await Role.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Role deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting role:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting role.",
    });
  }
};

module.exports = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
};
