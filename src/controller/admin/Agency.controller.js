const AgencyModel = require("../../model/Agency");
const User = require("../../model/User");

exports.getAllAgencies = async (req, res) => {
  try {
    const agencies = await AgencyModel.find({}).select("-password");
    res.status(200).json({ agencies });
  } catch (error) {
    console.error("Error fetching agencies:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching agencies",
    });
  }
};

exports.getPendingAgencies = async (req, res) => {
  try {
    const pendingAgencies = await AgencyModel.find({
      approved: false,
    }).select("-password");

    res.status(200).json({ pendingAgencies });
  } catch (error) {
    console.error("Error fetching pending agencies:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching pending agencies",
    });
  }
};

exports.approveAgency = async (req, res) => {
  try {
    const { agencyId } = req.params;
    const agency = await AgencyModel.findById(agencyId);
    if (!agency) {
      return res.status(404).json({ message: "AgencyTeam not found" });
    }
    agency.approved = true;
    await agency.save();
    res.status(200).json({ message: "AgencyTeam approved successfully" });
  } catch (error) {
    console.error("Error approving agency:", error);
    res.status(500).json({ message: "Error approving agencyTeam" });
  }
};

exports.rejectAgency = async (req, res) => {
  try {
    const { agencyId } = req.params;
    const agency = await AgencyModel.findById(agencyId);
    if (!agency) {
      return res.status(404).json({ message: "AgencyTeam not found" });
    }
    await User.findByIdAndDelete(agency.user);
    await AgencyModel.findByIdAndDelete(agencyId);
    res
      .status(200)
      .json({ message: "AgencyTeam rejected and deleted successfully" });
  } catch (error) {
    console.error("Error rejecting agency:", error);
    res.status(500).json({ message: "Error rejecting agencyTeam" });
  }
};
