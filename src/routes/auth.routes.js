const express = require("express");
const rateLimit = require("express-rate-limit");
const router = express.Router();
const { login, refresh, logout, me } = require("../controller/auth.controller");
const isAuth = require("../middleware/isAuth");
const validate = require("../middleware/validate");
const { loginSchema, refreshSchema } = require("../validators/auth.validators");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts, please try again later." },
});

router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/refresh", validate(refreshSchema), refresh);
router.post("/logout", isAuth, logout);
router.get("/me", isAuth, me);

module.exports = router;
