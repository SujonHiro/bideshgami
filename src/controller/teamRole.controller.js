const TeamRole = require("../model/TeamRole");

const createTeamRole = async (req, res) => {
  try {
    const creator = req.user;
    const { name, permissions } = req.body;

    if (creator.role !== "admin" && creator.role !== "agency") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not have permission to create roles.",
      });
    }

    if (!name || !permissions || !Array.isArray(permissions)) {
      return res.status(400).json({
        success: false,
        message: "Role name and a list of permissions are required.",
      });
    }

    const existingRole = await TeamRole.findOne({
      name,
      createdBy: creator._id,
    });
    if (existingRole) {
      return res.status(400).json({
        success: false,
        message: `You have already created a role with the name "${name}".`,
      });
    }
    const teamRole = new TeamRole({
      name,
      permissions,
      createdBy: creator._id,
    });

    await teamRole.save();

    res.status(201).json({
      success: true,
      message: "Team role created successfully.",
      data: teamRole,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating team role.",
      error: error.message,
    });
  }
};

module.exports = {
  createTeamRole,
};
