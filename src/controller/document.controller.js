const Document = require("../model/Document");
const createDocument = async (req, res) => {
  try {
    const { name, description } = req.body;

    const documentName = await Document.findOne({ name: name });

    if (documentName) {
      return res.status(400).json({ message: "Already created Document" });
    }

    const document = await Document.create({ name, description });
    res.status(201).json({
      message: "Successfully created",
      document,
    });
  } catch (error) {
    console.error("Error creating document:", error);
    res.status(400).json({ message: "Error creating document" });
  }
};

const getAllDocuments = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [documents, total] = await Promise.all([
      Document.find().skip(skip).limit(limit).sort({ name: 1 }),
      Document.countDocuments(),
    ]);

    res.status(200).json({
      documents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching documents:", error);
    res.status(500).json({ message: "Error fetching documents" });
  }
};

module.exports = {
  createDocument,
  getAllDocuments,
};
