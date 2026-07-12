const { PERMISSIONS } = require("./permissions");

const BUILT_IN_ROLES = {
  admin: {
    permissions: ["*"],
    isSystem: true,
  },
  agency: {
    permissions: {
      Recruiting: [
        PERMISSIONS.ADS_CREATE,
        PERMISSIONS.ADS_EDIT,
        PERMISSIONS.ADS_VIEW_OWN,
        PERMISSIONS.ADS_VIEW_DETAILS,
        PERMISSIONS.ADS_DELETE,
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.REPORTS_VIEW,
        PERMISSIONS.COUNTRY_CREATE,
        PERMISSIONS.PAYMENT_MANAGE,
        PERMISSIONS.TEAM_MANAGE,
        PERMISSIONS.ROLE_MANAGE,
        PERMISSIONS.UPLOAD_FILE,
      ],
      hajj: [
        PERMISSIONS.ADS_CREATE_HAJJ,
        PERMISSIONS.ADS_VIEW_OWN,
        PERMISSIONS.ADS_VIEW_DETAILS,
        PERMISSIONS.REPORTS_VIEW,
        PERMISSIONS.TEAM_MANAGE,
        PERMISSIONS.UPLOAD_FILE,
      ],
      student: [
        PERMISSIONS.ADS_CREATE_STUDENT,
        PERMISSIONS.ADS_VIEW_OWN,
        PERMISSIONS.ADS_VIEW_DETAILS,
        PERMISSIONS.REPORTS_VIEW,
        PERMISSIONS.TEAM_MANAGE,
        PERMISSIONS.ADS_DELETE,
        PERMISSIONS.UPLOAD_FILE,
      ],
    },
    isSystem: true,
  },
  merchant: {
    permissions: [
      PERMISSIONS.ADS_CREATE,
      PERMISSIONS.ADS_EDIT,
      PERMISSIONS.ADS_VIEW_OWN,
      PERMISSIONS.ADS_VIEW_DETAILS,
      PERMISSIONS.UPLOAD_FILE,
    ],
    isSystem: true,
  },
  customer: {
    permissions: [
      PERMISSIONS.ADS_VIEW_ALL,
    ],
    isSystem: true,
  },
};

module.exports = BUILT_IN_ROLES;
