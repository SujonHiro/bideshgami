const TeamRole = require("../model/TeamRole");

const AGENCY_TYPE_PERMISSIONS = {
  basic: ["dashboard", "my_ads", "view_reports"],
  Recruiting: [
    "create_ads_work",
    "my_ads",
    "my_ads_details",
    "edit_ads_work",
    "create_country",
    "view_reports",
  ],
  hajj: ["create_ads_hajj", "view_reports", "manage_team"],
  student: ["create_ads_student", "view_reports", "manage_team", "delete_ads"],
};
const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        return res
          .status(401)
          .json({ message: "Unauthorized: Not authenticated." });
      }

      if (user.role === "admin") {
        return next();
      }

      if (user.role === "admin_employee" || user.role === "agency_employee") {
        if (!user.teamRole) {
          return res.status(403).json({
            message: "Forbidden: You have not been assigned a team role.",
          });
        }

        const role = await TeamRole.findById(user.teamRole).lean();

        if (role && role.permissions.includes(requiredPermission)) {
          return next();
        }
      }

      if (user.role === "agency") {
        const agencyType = user.profile?.agencyType;

        const allowed = AGENCY_TYPE_PERMISSIONS[agencyType] || [];

        if (allowed.includes(requiredPermission)) return next();
      }
      return res.status(403).json({
        message: "Forbidden: You do not have the required permission.",
      });
    } catch (error) {
      res.status(500).json({
        message: "Error during permission check.",
        error: error.message,
      });
    }
  };
};

module.exports = checkPermission;
