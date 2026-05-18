const mongoose = require("mongoose");
const User = require("../model/User");
const Customer = require("../model/Customer");
const Agency = require("../model/Agency");
const Merchant = require("../model/Merchant");
const TeamRole = require("../model/TeamRole");
const jwt = require("jsonwebtoken");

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

    const user = new User({
      email,
      password,
      role: "customer",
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
    res.status(500).json({
      success: false,
      message: "Error creating customer.",
      error: error.message,
    });
  }
};

const registerAgency = async (req, res) => {
  const {
    email,
    gender,
    designation,
    password,
    agencyName,
    agencyType,
    agencyAddress,
    licenseNumber,
    phone,
    bankName,
    accountName,
    accountNumber,
    branchName,
    routingNumber,
    companyPhoto,
    uploadNID,
    uploadTradeLicence,
    uploadHLOrRL,
    uploadCivilAviationLicence,
  } = req.body;

  if (
    !email ||
    !password ||
    !agencyName ||
    !agencyType ||
    !agencyAddress ||
    !licenseNumber ||
    !phone ||
    !gender ||
    !designation
  ) {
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

    const agency = new Agency({
      agencyName,
      agencyType,
      designation,
      agencyAddress,
      licenseNumber,
      phone,
      bankName,
      accountName,
      accountNumber,
      branchName,
      routingNumber,
      companyPhoto,
      uploadNID,
      uploadTradeLicence,
      uploadHLOrRL,
      uploadCivilAviationLicence,
    });
    const user = new User({
      email,
      password,
      gender,
      role: "agency",
      profileType: "Agency",
      profile: agency._id,
    });
    agency.user = user._id;

    await agency.save({ session });
    await user.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message:
        "Agency registration successful. Your application is pending approval.",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({
      success: false,
      message: "Error creating agency.",
      error: error.message,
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

    const user = new User({
      email,
      password,
      role: "merchant",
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
    res.status(500).json({
      success: false,
      message: "Error creating merchant.",
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    switch (user.role) {
      case "agency":
      case "merchant": {
        if (!user.profile) {
          return res
            .status(403)
            .json({ message: "Login failed: User profile not found." });
        }
        const ProfileModel = mongoose.model(user.profileType);
        const profile = await ProfileModel.findById(user.profile);

        if (!profile || !profile.approved) {
          return res.status(403).json({
            message: "Your account is not yet approved by an administrator.",
          });
        }
        break;
      }

      case "admin":
      case "customer":
      case "admin_employee":
      case "agency_employee":
        break;

      default:
        return res
          .status(500)
          .json({ message: "Login failed: Unknown user role." });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.email;
    return res
      .status(200)
      .json({ message: "Login successful", userObj, token });
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error });
  }
};

//for agency

const getProfile = async (req, res) => {
  res.json(req.user);
};

const createEmployee = async (req, res) => {
  try {
    const creator = req.user;
    const { email, password, teamRoleId } = req.body;

    if (creator.role !== "admin" && creator.role !== "agency") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not have permission to create employees.",
      });
    }

    if (!email || !password || !teamRoleId) {
      return res.status(400).json({
        success: false,
        message: "Email, password, and teamRoleId are required.",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const teamRole = await TeamRole.findById(teamRoleId);
    if (!teamRole) {
      return res
        .status(404)
        .json({ success: false, message: "The specified role was not found." });
    }

    if (teamRole.createdBy.toString() !== creator._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only assign roles that you have created.",
      });
    }

    const employeeRole =
      creator.role === "admin" ? "admin_employee" : "agency_employee";

    const employee = new User({
      email,
      password,
      role: employeeRole,
      teamRole: teamRole._id,
      createdBy: creator._id,
    });

    await employee.save();

    res.status(201).json({
      success: true,
      message: "Employee created successfully.",
      data: employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating employee.",
      error: error.message,
    });
  }
};

module.exports = {
  registerCustomer,
  registerAgency,
  registerMerchant,
  loginUser,
  createEmployee,
  getProfile,
};
