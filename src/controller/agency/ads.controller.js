const mongoose = require("mongoose");
const AdsModel = require("../../model/Ads");
const PaymentModel = require("../../model/Payment");

// Create a new Ad
exports.createAd = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const userId = req.user._id;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId ID is required",
      });
    }

    if (!req.body.title || !req.body.country) {
      return res.status(400).json({
        success: false,
        message: "Title and country are required fields.",
      });
    }
    const adData = {
      ...req.body,
      userId,
    };

    const newAd = new AdsModel(adData);
    await newAd.save({ session });

    let advanceAfterBeforeId = null;
    let afterBeforeId = null;

    if (req.body.paymentType === "advanceAfterBefore") {
      const paymentData = {
        postId: newAd._id,
        paymentType: "advanceAfterBefore",
        advanceAfterBefore: {
          ...req.body.paymentDetails,
        },
      };
      const payment = await PaymentModel.create([paymentData], { session });
      advanceAfterBeforeId = payment[0]._id;
    } else {
      const paymentData = {
        postId: newAd._id,
        paymentType: "AfterBefore",
        AfterBefore: {
          ...req.body.paymentDetails,
        },
      };
      const payment = await PaymentModel.create([paymentData], { session });
      afterBeforeId = payment[0]._id;
    }

    if (advanceAfterBeforeId) {
      newAd.advanceAfterBeforePaymentId = advanceAfterBeforeId;
    } else {
      newAd.afterBeforePaymentId = afterBeforeId;
    }

    await newAd.save({ session });

    await session.commitTransaction();
    session.endSession();
    res.status(201).json({
      success: true,
      data: newAd,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Create ad error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating ad",
    });
  }
};

exports.getAdsBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const loggedInUserId = req.user._id;

    const result = await AdsModel.aggregate([
      {
        $match: {
          slug: slug,
          userId: loggedInUserId,
        },
      },
      {
        $lookup: {
          from: "payments",
          localField: "_id",
          foreignField: "postId",
          as: "payments",
        },
      },
      {
        $lookup: {
          from: "countries",
          localField: "country",
          foreignField: "_id",
          as: "country",
        },
      },
      {
        $lookup: {
          from: "currencies",
          localField: "currency",
          foreignField: "_id",
          as: "currency",
        },
      },
      {
        $lookup: {
          from: "worktypes",
          localField: "typeOfWork",
          foreignField: "_id",
          as: "typeOfWork",
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "category_id",
          foreignField: "_id",
          as: "category_id",
        },
      },
      {
        $lookup: {
          from: "documents",
          localField: "requiredDocument",
          foreignField: "_id",
          as: "documents",
        },
      },
      {
        $project: {
          title: 1,
          description: 1,
          companyName: 1,
          companyLocation: 1,
          banner: 1,
          selectionCategory: 1,
          tradeOnVisa: 1,
          sponsorName: 1,
          typeOfVisa: 1,
          salary: 1,
          iqmaExpress: 1,
          education: 1,
          foodExpress: 1,
          minAge: 1,
          maxAge: 1,
          workingHours: 1,
          totalQuota: 1,
          durationOfEmployment: 1,
          accommodationExpress: 1,
          gender: 1,
          packageInclude: 1,
          applicationDeadline: 1,
          delegateionDate: 1,
          requiredExp: 1,
          basePrice: 1,
          customerPayableWithCM: 1,
          agentPayableWithCM: 1,
          approved: 1,
          advanceAfterBeforePaymentId: 1,
          afterBeforePaymentId: 1,
          terms: 1,
          renewable: 1,
          payments: 1,
          category_id: 1,
          country: { $arrayElemAt: ["$country.name", 0] },
          //category: { $arrayElemAt: ["$category_id.name", 0] },
          currency: { $arrayElemAt: ["$currency.symbol", 0] },
          typeOfWork: { $arrayElemAt: ["$typeOfWork.workTypeName", 0] },
          requiredDocuments: "$documents",
        },
      },
    ]);

    if (!result || result.length === 0)
      return res
        .status(403)
        .json({ message: "You are not authorized to view this post" });

    return res.json(result[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getAdsBySpecificUsers = async (req, res) => {
  const { userId } = req.params;

  try {
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }
    if (req.user._id.toString() !== userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to view other users' ads" });
    }
    const ads = await AdsModel.find({ userId })
      .select("banner title slug salary currency companyName totalQuota")
      .populate("currency", "symbol");

    if (!ads || ads.length === 0) {
      return res.status(404).json({ message: "Ads not found" });
    }
    res.status(200).json({ success: true, data: ads });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

//get all ads
exports.getAllAds = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [ads, total] = await Promise.all([
      AdsModel.find()
        .select("title banner basePrice approved slug")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      AdsModel.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: ads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get all ads error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching ads",
    });
  }
};

// Update an Ad
exports.updateAd = async (req, res) => {
  const { slug } = req.params;
  const userId = req.user?._id;

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const ad = await AdsModel.findOne({ slug }).session(session);

    if (!ad) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ success: false, message: "Ad not found" });
    }
    if (ad.userId.toString() !== userId.toString()) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({
        success: false,
        message: "You are not authorized to edit this ad",
      });
    }
    if (ad.approved) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({
        success: false,
        message: "Cannot edit an ad that has been approved",
      });
    }
    const { paymentType, paymentDetails, ...adData } = req.body;
    Object.assign(ad, adData);

    if (paymentType && paymentDetails) {
      const existingPaymentId =
        ad.advanceAfterBeforePaymentId || ad.afterBeforePaymentId;
      const existingPayment = existingPaymentId
        ? await PaymentModel.findById(existingPaymentId).session(session)
        : null;

      if (existingPayment && existingPayment.paymentType === paymentType) {
        const paymentField =
          paymentType === "advanceAfterBefore"
            ? "advanceAfterBefore"
            : "AfterBefore";
        existingPayment[paymentField] = paymentDetails;
        await existingPayment.save({ session });
      } else {
        if (existingPaymentId) {
          await PaymentModel.findByIdAndDelete(existingPaymentId, { session });
        }
        let newPayment;
        if (paymentType === "advanceAfterBefore") {
          const paymentData = {
            postId: ad._id,
            paymentType: "advanceAfterBefore",
            advanceAfterBefore: { ...paymentDetails },
          };
          newPayment = (
            await PaymentModel.create([paymentData], { session })
          )[0];
          ad.advanceAfterBeforePaymentId = newPayment._id;
          ad.afterBeforePaymentId = null;
        } else {
          const paymentData = {
            postId: ad._id,
            paymentType: "AfterBefore",
            AfterBefore: { ...paymentDetails },
          };
          newPayment = (
            await PaymentModel.create([paymentData], { session })
          )[0];
          ad.afterBeforePaymentId = newPayment._id;
          ad.advanceAfterBeforePaymentId = null;
        }
      }
    } else if (paymentDetails) {
      const existingPaymentId =
        ad.advanceAfterBeforePaymentId || ad.afterBeforePaymentId;
      if (existingPaymentId) {
        const existingPayment =
          await PaymentModel.findById(existingPaymentId).session(session);
        if (existingPayment) {
          const paymentField =
            existingPayment.paymentType === "advanceAfterBefore"
              ? "advanceAfterBefore"
              : "AfterBefore";
          existingPayment[paymentField] = {
            ...existingPayment[paymentField]._doc,
            ...paymentDetails,
          };
          await existingPayment.save({ session });
        }
      }
    }

    const updatedAd = await ad.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      success: true,
      message: "Ad updated successfully",
      data: updatedAd,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Update ad error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating ad",
    });
  }
};
