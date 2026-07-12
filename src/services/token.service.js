const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../model/User");
const Role = require("../model/Role");
const {
  ACCESS_SECRET,
  REFRESH_SECRET,
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL,
  REFRESH_COOKIE_NAME,
  cookieOptions,
} = require("../config/auth");

async function signAccessToken(user) {
  const role = await Role.findById(user.roleId).lean();
  const perms = role ? role.permissions : [];
  return jwt.sign(
    {
      sub: user._id.toString(),
      roleId: user.roleId ? user.roleId.toString() : null,
      perms,
      tv: user.tokenVersion,
    },
    ACCESS_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL },
  );
}

async function signRefreshToken(user) {
  const jti = crypto.randomBytes(32).toString("hex");
  const token = jwt.sign(
    {
      sub: user._id.toString(),
      tv: user.tokenVersion,
      jti,
    },
    REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_TTL },
  );
  return { token, jti };
}

async function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET);
}

async function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET);
}

async function issueTokenPair(user, res) {
  const accessToken = await signAccessToken(user);
  const { token: refreshToken, jti } = await signRefreshToken(user);
  user.refreshTokenId = jti;
  await user.save();
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, cookieOptions);
  return { accessToken, refreshToken };
}

async function invalidateUser(userId) {
  return User.findByIdAndUpdate(
    userId,
    { $inc: { tokenVersion: 1 }, $set: { refreshTokenId: null } },
    { new: true },
  );
}

async function invalidateRole(roleId) {
  return User.updateMany(
    { roleId },
    { $inc: { tokenVersion: 1 }, $set: { refreshTokenId: null } },
  );
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  issueTokenPair,
  invalidateUser,
  invalidateRole,
  REFRESH_COOKIE_NAME,
};
