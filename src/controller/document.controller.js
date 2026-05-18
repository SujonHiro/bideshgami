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
    res.status(400).json({ message: error.message });
  }
};

const getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find();
    res.status(200).json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createDocument,
  getAllDocuments,
};
