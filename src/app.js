require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("./middleware/sanitize");

const roleRoutes = require("./routes/role.routes");
const userRoutes = require("./routes/user.routes");
const listRoutes = require("./routes/lists.routes");
const currRoutes = require("./routes/currency.routes");
const uploadRoutes = require("./routes/upload.routes");
const adsRoutes = require("./routes/ads.routes");
const agencyRoutes = require("./routes/agency.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

const cookieParser = require("cookie-parser");

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});

const allowedOrigins = (process.env.CORS_ORIGIN || "https://bideshgami-forntend.vercel.app,http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "https://res.cloudinary.com", "data:"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", ...allowedOrigins],
    },
  },
}));
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(morgan("combined"));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use("/api/", apiLimiter);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log(`Database connection is successful`);
  })
  .catch((err) => {
    console.log(`Database connection failed`, err);
  });

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/roles", roleRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/lists", listRoutes);
app.use("/api/v1/currency", currRoutes);
app.use("/api/v1/upload", uploadRoutes);
app.use("/api/v1/ads", adsRoutes);
app.use("/api/v1/agency", agencyRoutes);

app.get("/", (req, res) => {
  res.send("Server is running...");
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Not found" });
});

app.use(require("./middleware/errorHandler"));

module.exports = app;
