const mongoose = require("mongoose");
const User = require("../model/User");
const {
  issueTokenPair,
  invalidateUser,
  verifyRefreshToken,
  signAccessToken,
  REFRESH_COOKIE_NAME,
} = require("../services/token.service");
const { cookieOptions } = require("../config/auth");

async function checkApprovalGate(user) {
  if (user.role === "agency" || user.role === "merchant") {
    if (!user.profile) {
      throw new Error("Login failed: User profile not found.");
    }
    const ProfileModel = mongoose.model(user.profileType);
    const profile = await ProfileModel.findById(user.profile);
    if (!profile || !profile.approved) {
      return "Your account is not yet approved by an administrator.";
    }
    return null;
  }

  if (user.role === "agency_employee" || user.role === "admin_employee") {
    if (!user.createdBy) {
      return "Login failed: Employee has no parent account.";
    }
    const creator = await User.findById(user.createdBy);
    if (!creator) {
      return "Login failed: Parent account not found.";
    }
    if (creator.profileType === "Agency" && creator.profile) {
      const Agency = mongoose.model("Agency");
      const agency = await Agency.findById(creator.profile);
      if (!agency || !agency.approved) {
        return "Your agency is not yet approved by an administrator.";
      }
    }
    return null;
  }

  return null;
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).populate("profile");
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const blocked = await checkApprovalGate(user);
    if (blocked) {
      return res.status(403).json({ message: blocked });
    }

    const role = user.roleId ? await mongoose.model("Role").findById(user.roleId).lean() : null;
    const permissions = role ? role.permissions : [];

    const { accessToken } = await issueTokenPair(user, res);

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.email;

    return res
      .status(200)
      .json({ message: "Login successful", userObj, token: accessToken, permissions });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Error logging in" });
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.cookies ? req.cookies[REFRESH_COOKIE_NAME] : null;
    if (!token) {
      return res.status(401).json({ message: "No refresh token provided." });
    }

    let decoded;
    try {
      decoded = await verifyRefreshToken(token);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired refresh token." });
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid refresh token." });
    }

    if (user.tokenVersion !== decoded.tv) {
      return res.status(401).json({ message: "Session revoked. Please log in again." });
    }

    if (user.refreshTokenId !== decoded.jti) {
      return res.status(401).json({ message: "Refresh token has already been used. Please log in again." });
    }

    const role = user.roleId ? await mongoose.model("Role").findById(user.roleId).lean() : null;
    const permissions = role ? role.permissions : [];

    const { accessToken } = await issueTokenPair(user, res);

    return res.status(200).json({
      message: "Token refreshed",
      token: accessToken,
      permissions,
    });
  } catch (error) {
    console.error("Error refreshing token:", error);
    res.status(500).json({ message: "Error refreshing token" });
  }
}

async function logout(req, res, next) {
  try {
    if (req.user) {
      await invalidateUser(req.user._id);
    }
    res.clearCookie(REFRESH_COOKIE_NAME, cookieOptions);
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Error logging out:", error);
    res.status(500).json({ message: "Error logging out" });
  }
}

async function me(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select("-password").populate("profile").lean();
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const role = user.roleId ? await mongoose.model("Role").findById(user.roleId).lean() : null;
    user.permissions = role ? role.permissions : [];
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Error fetching profile" });
  }
}

module.exports = { login, refresh, logout, me };
