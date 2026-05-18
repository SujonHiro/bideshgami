const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const session = require("express-session");

const roleRoutes = require("./routes/teamRole.routes");
const userRoutes = require("./routes/user.routes");
const listRoutes = require("./routes/lists.routes");
const currRoutes = require("./routes/currency.routes");
const uploadRoutes = require("./routes/upload.routes");
const adsRoutes = require("./routes/ads.routes");
const agencyRoutes = require("./routes/agency.routes");
require("dotenv").config();
const app = express();

const cookieParser = require("cookie-parser");

app.use(helmet());
app.use(
  cors({
    origin: ["https://bideshgami-forntend.vercel.app", "http://localhost:5173"],
    credentials: true,
  }),
);

app.use(morgan("combined"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "supersecret",
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log(`Database connection is successful`);
  })
  .catch((err) => {
    console.log(`Database connection failed`, err);
  });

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

module.exports = app;
