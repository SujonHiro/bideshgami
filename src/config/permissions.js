const PERMISSIONS = {
  ADS_CREATE: "ads:create",
  ADS_EDIT: "ads:edit",
  ADS_DELETE: "ads:delete",
  ADS_VIEW_OWN: "ads:view_own",
  ADS_VIEW_ALL: "ads:view_all",
  ADS_VIEW_DETAILS: "ads:view_details",
  ADS_CREATE_HAJJ: "ads:create_hajj",
  ADS_CREATE_STUDENT: "ads:create_student",

  DASHBOARD_VIEW: "dashboard:view",
  REPORTS_VIEW: "reports:view",

  TEAM_MANAGE: "team:manage",
  ROLE_MANAGE: "role:manage",

  COUNTRY_CREATE: "country:create",
  CATEGORY_MANAGE: "category:manage",
  WORKTYPE_MANAGE: "worktype:manage",
  DOCUMENT_MANAGE: "document:manage",
  CURRENCY_MANAGE: "currency:manage",

  AGENCY_MANAGE: "agency:manage",
  AGENCY_APPROVE: "agency:approve",

  USER_MANAGE: "users:manage",
  USER_VIEW: "users:view",

  UPLOAD_FILE: "upload:file",
  PAYMENT_MANAGE: "payment:manage",
};

const PERMISSION_LIST = Object.values(PERMISSIONS);

const OLD_TO_NEW_PERMISSIONS = {
  create_ads_work: PERMISSIONS.ADS_CREATE,
  edit_ads_work: PERMISSIONS.ADS_EDIT,
  delete_ads: PERMISSIONS.ADS_DELETE,
  my_ads: PERMISSIONS.ADS_VIEW_OWN,
  my_ads_details: PERMISSIONS.ADS_VIEW_DETAILS,
  dashboard: PERMISSIONS.DASHBOARD_VIEW,
  view_reports: PERMISSIONS.REPORTS_VIEW,
  create_country: PERMISSIONS.COUNTRY_CREATE,
  create_ads_hajj: PERMISSIONS.ADS_CREATE_HAJJ,
  create_ads_student: PERMISSIONS.ADS_CREATE_STUDENT,
  manage_team: PERMISSIONS.TEAM_MANAGE,
};

module.exports = { PERMISSIONS, PERMISSION_LIST, OLD_TO_NEW_PERMISSIONS };
