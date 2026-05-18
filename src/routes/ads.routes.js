const express = require("express");
const {
  createAd,
  getAdsBySlug,
  getAllAds,
  getAdsBySpecificUsers,
  updateAd,
} = require("../controller/agency/ads.controller");

const PaymentController = require("../controller/agency/payment.controller");

const checkPermission = require("../middleware/checkPermission");
const isAuth = require("../middleware/isAuth");
const router = express.Router();

// Ad routes
router.post("/create", isAuth, checkPermission("create_ads_work"), createAd);
router.get("/:slug", isAuth, checkPermission("my_ads_details"), getAdsBySlug);
router.get("/", getAllAds);
router.get(
  "/user/:userId",
  isAuth,
  checkPermission("my_ads"),
  getAdsBySpecificUsers
);
router.put("/:slug", isAuth, checkPermission("edit_ads_work"), updateAd);
router.post("/payment", PaymentController.createPayment);

module.exports = router;
