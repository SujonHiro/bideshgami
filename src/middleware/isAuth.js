const User = require("../model/User");
const {
  verifyAccessToken,
  REFRESH_COOKIE_NAME,
} = require("../services/token.service");

const isAuth = async (req, res, next) => {
  try {
    let token;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: No token provided" });
    }

    let decoded;
    try {
      decoded = await verifyAccessToken(token);
    } catch (err) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: Invalid or expired token" });
    }

    const user = await User.findById(decoded.sub)
      .select("-password")
      .populate("profile")
      .lean();

    if (!user || !user.isActive) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: Invalid token or user deactivated" });
    }

    if (user.tokenVersion !== decoded.tv) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: Session revoked. Please log in again." });
    }

    user.permissions = decoded.perms || [];
    req.user = user;
    next();
  } catch (error) {
    console.error("Token verification failed:", error);
    return res.status(401).json({ success: false, message: "Unauthorized: Invalid token" });
  }
};

module.exports = isAuth;
