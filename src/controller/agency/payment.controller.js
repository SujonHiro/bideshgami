const PaymentModel = require("../../model/Payment");

exports.createPayment = async (req, res) => {
  const paymentsData = req.body;

  try {
    const newPayments = await PaymentModel.insertMany(paymentsData);
    res.status(201).json({
      success: true,
      count: newPayments.length,
      data: newPayments,
    });
  } catch (error) {
    console.error("Create payment error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating payments",
      error: error.message,
    });
  }
};
