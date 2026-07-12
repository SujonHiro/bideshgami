const mongoose = require("mongoose");
const User = require("../model/User");
const Customer = require("../model/Customer");
const Agency = require("../model/Agency");
const Merchant = require("../model/Merchant");
const Role = require("../model/Role");

async function resolveSystemRole(key) {
  const role = await Role.findOne({ key });
  if (!role) {
    throw new Error(`System role "${key}" not found. Run the role migration/seed.`);
  }
  return role;
}

const registerCustomer = async (req, res) => {
  const {
    email,
    password,
    name,
    phone,
    gender,
    dateOfBirth,
    district,
    policeStation,
  } = req.body;

  if (!email || !password || !name || !phone) {
    return res.status(400).json({
      success: false,
      message: "Email, password, name, and phone are required.",
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const customer = new Customer({
      name,
      phone,
      gender,
      dateOfBirth,
      district,
      policeStation,
    });

    const role = await resolveSystemRole("customer");

    const user = new User({
      email,
      password,
      role: "customer",
      roleId: role._id,
      profileType: "Customer",
      profile: customer._id,
    });

    customer.user = user._id;

    await customer.save({ session });
    await user.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error creating customer:", error);
    res.status(500).json({
      success: false,
      message: "Error creating customer.",
    });
  }
};

const registerAgency = async (req, res) => {
  const {
    email, gender, designation, password, agencyName, agencyType,
    agencyAddress, licenseNumber, phone, bankName, accountName,
    accountNumber, branchName, routingNumber, companyPhoto,
    uploadNID, uploadTradeLicence, uploadHLOrRL, uploadCivilAviationLicence,
  } = req.body;

  if (!email || !password || !agencyName || !agencyType || !agencyAddress ||
      !licenseNumber || !phone || !gender || !designation) {
    return res.status(400).json({
      success: false,
      message: "Email, password, and required agency details are mandatory.",
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const userId = new mongoose.Types.ObjectId();
    const agencyId = new mongoose.Types.ObjectId();

    const agency = new Agency({
      _id: agencyId,
      user: userId, 
      agencyName, agencyType, designation, agencyAddress,
      licenseNumber, phone, bankName, accountName, accountNumber,
      branchName, routingNumber, companyPhoto, uploadNID,
      uploadTradeLicence, uploadHLOrRL, uploadCivilAviationLicence,
    });

    const role = await resolveSystemRole(`agency.${agencyType.toLowerCase()}`);

    const user = new User({
      _id: userId,
      email, password, gender,
      role: "agency",
      roleId: role._id,
      profileType: "Agency",
      profile: agencyId,
    });

    await agency.save({ session });
    await user.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: "Agency registration successful. Your application is pending approval.",
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Registration Error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating agency.",
    });
  }
};

const registerMerchant = async (req, res) => {
  const {
    email,
    password,
    name,
    gender,
    agentShopName,
    agentShopAddress,
    phone,
  } = req.body;

  if (!email || !password || !name || !phone) {
    return res.status(400).json({
      success: false,
      message: "Email, password, name, and phone are required.",
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const merchant = new Merchant({
      name,
      gender,
      agentShopName,
      agentShopAddress,
      phone,
    });

    const role = await resolveSystemRole("merchant");

    const user = new User({
      email,
      password,
      role: "merchant",
      roleId: role._id,
      profileType: "Merchant",
      profile: merchant._id,
    });

    merchant.user = user._id;

    await merchant.save({ session });
    await user.save({ session });

    await session.commitTransaction();
    session.endSession();

    res
      .status(201)
      .json({ success: true, message: "Merchant registered successfully." });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error creating merchant:", error);
    res.status(500).json({
      success: false,
      message: "Error creating merchant.",
    });
  }
};

const getProfile = async (req, res) => {
  res.json(req.user);
};

const createEmployee = async (req, res) => {
  try {
    const creator = req.user;
    const { email, password, roleId } = req.body;

    if (!email || !password || !roleId) {
      return res.status(400).json({
        success: false,
        message: "Email, password, and roleId are required.",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return res
        .status(404)
        .json({ success: false, message: "The specified role was not found." });
    }

    if (role.isSystem) {
      return res.status(400).json({
        success: false,
        message: "Employees must be assigned a custom role, not a system role.",
      });
    }

    if (role.createdBy.toString() !== creator._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only assign roles that you have created.",
      });
    }

    if (creator.role === "agency") {
      const expectedOrg = creator.profile ? creator.profile.toString() : null;
      if (!role.orgId || role.orgId.toString() !== expectedOrg) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: This role does not belong to your agency.",
        });
      }
    } else if (creator.role === "admin") {
      if (role.orgId) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: Admin roles must not be scoped to an agency.",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Only admins and agencies can create employees.",
      });
    }

    const employeeRole =
      creator.role === "admin" ? "admin_employee" : "agency_employee";

    const employee = new User({
      email,
      password,
      role: employeeRole,
      roleId: role._id,
      createdBy: creator._id,
    });

    await employee.save();

    res.status(201).json({
      success: true,
      message: "Employee created successfully.",
      data: employee,
    });
  } catch (error) {
    console.error("Error creating employee:", error);
    res.status(500).json({
      success: false,
      message: "Error creating employee.",
    });
  }
};

module.exports = {
  registerCustomer,
  registerAgency,
  registerMerchant,
  createEmployee,
  getProfile,
};
