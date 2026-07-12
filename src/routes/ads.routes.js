const express = require("express");
const {
  createAd,
  getAdsBySlug,
  getAllAds,
  getAdsBySpecificUsers,
  updateAd,
} = require("../controller/agency/ads.controller");

const PaymentController = require("../controller/agency/payment.controller");

const authorize = require("../middleware/authorize");
const isAuth = require("../middleware/isAuth");
const router = express.Router();

router.get("/", getAllAds);
router.get("/user/:userId", isAuth, authorize("ads:view_own"), getAdsBySpecificUsers);
router.post("/create", isAuth, authorize("ads:create"), createAd);
router.get("/:slug", isAuth, authorize("ads:view_details"), getAdsBySlug);
router.put("/:slug", isAuth, authorize("ads:edit"), updateAd);
router.post("/payment", isAuth, authorize("payment:manage"), PaymentController.createPayment);

module.exports = router;
