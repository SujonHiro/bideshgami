const { z } = require("zod");
const { PERMISSION_LIST } = require("../config/permissions");

const email = z.string().email("A valid email is required").toLowerCase().trim();
const password = z.string().min(8, "Password must be at least 8 characters");
const name = z.string().min(1, "Name is required").trim();
const phone = z.string().min(1, "Phone is required").trim();

const loginSchema = z.object({
  email: email,
  password: z.string().min(1, "Password is required"),
});

const registerCustomerSchema = z.object({
  email,
  password,
  name,
  phone,
  gender: z.enum(["male", "female", "other"]).optional(),
  dateOfBirth: z.string().optional(),
  district: z.string().optional(),
  policeStation: z.string().optional(),
});

const registerAgencySchema = z.object({
  email,
  password,
  gender: z.enum(["male", "female", "other"]),
  designation: z.string().min(1),
  agencyName: z.string().min(1),
  agencyType: z.enum(["Recruiting", "Hajj", "Student"]),
  agencyAddress: z.string().min(1),
  licenseNumber: z.string().min(1),
  phone,
  bankName: z.string().optional(),
  accountName: z.string().optional(),
  accountNumber: z.string().optional(),
  branchName: z.string().optional(),
  routingNumber: z.string().optional(),
  companyPhoto: z.string().optional(),
  uploadNID: z.string().optional(),
  uploadTradeLicence: z.string().optional(),
  uploadHLOrRL: z.string().optional(),
  uploadCivilAviationLicence: z.string().optional(),
});

const registerMerchantSchema = z.object({
  email,
  password,
  name,
  gender: z.enum(["male", "female", "other"]).optional(),
  agentShopName: z.string().optional(),
  agentShopAddress: z.string().optional(),
  phone,
});

const employeeSchema = z.object({
  email,
  password,
  roleId: z.string().min(1, "roleId is required"),
});

const roleSchema = z.object({
  name: z.string().min(1, "Role name is required").trim(),
  permissions: z.array(z.enum(PERMISSION_LIST)).min(1, "At least one permission is required"),
});

const refreshSchema = z.object({});

module.exports = {
  loginSchema,
  registerCustomerSchema,
  registerAgencySchema,
  registerMerchantSchema,
  employeeSchema,
  roleSchema,
  refreshSchema,
};
