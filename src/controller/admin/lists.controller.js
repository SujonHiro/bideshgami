const CategoryModel = require("../../model/Category");

const CountryModel = require("../../model/Country");
const Document = require("../../model/Document");

const WorkTypeModel = require("../../model/WorkType");

// Create a new country
exports.createCountry = async (req, res) => {
  try {
    const { name } = req.body;
    const existingCountry = await CountryModel.findOne({ name });
    if (existingCountry) {
      return res
        .status(400)
        .json({ message: "Country with this name already exists" });
    }

    const newCountry = new CountryModel({
      name,
    });
    await newCountry.save();
    res
      .status(201)
      .json({ message: "Country created successfully", newCountry });
  } catch (error) {
    console.error("Error creating country:", error);
    res.status(500).json({
      success: false,
      message: "Error creating country",
      error: error.message,
    });
  }
};

exports.getAllCountries = async (req, res) => {
  try {
    const countries = await CountryModel.find();
    res.status(200).json({ countries });
  } catch (error) {
    console.error("Error fetching countries:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching countries",
      error: error.message,
    });
  }
};

// Create a new category
exports.createCategory = async (req, res) => {
  try {
    const { name, description, commisionType, cmValueCustomer, cmValueAgent } =
      req.body;

    const existingCategory = await CategoryModel.findOne({ name });

    if (existingCategory) {
      return res
        .status(400)
        .json({ message: "Category with this name already exists" });
    }
    const newCategory = new CategoryModel({
      name,
      description,
      commisionType,
      cmValueCustomer,
      cmValueAgent,
    });

    await newCategory.save();
    res
      .status(201)
      .json({ message: "Category created successfully", newCategory });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({
      success: false,
      message: "Error creating category",
      error: error.message,
    });
  }
};

//get allCategory list
exports.getAllCategory = async (req, res) => {
  try {
    const categories = await CategoryModel.find();
    res
      .status(200)
      .json({ message: "Categories fetched successfully", categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching categories",
      error: error.message,
    });
  }
};

//create new workType
exports.createWorkType = async (req, res) => {
  const { workTypeName } = req.body;
  try {
    const existingWorkType = await WorkTypeModel.findOne({ workTypeName });
    if (existingWorkType) {
      return res
        .status(400)
        .json({ message: "WorkType with this name already exists" });
    }
    const newWorkType = new WorkTypeModel({
      workTypeName,
    });

    await newWorkType.save();
    res
      .status(201)
      .json({ message: "WorkType created successfully", newWorkType });
  } catch (error) {
    console.error("Error creating workType:", error);
    res.status(500).json({
      success: false,
      message: "Error creating workType",
      error: error.message,
    });
  }
};

//get allWorkType list
exports.getAllWorkType = async (req, res) => {
  try {
    const workTypes = await WorkTypeModel.find();
    res
      .status(200)
      .json({ message: "WorkTypes fetched successfully", workTypes });
  } catch (error) {
    console.error("Error fetching workTypes:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching workTypes",
      error: error.message,
    });
  }
};

exports.createReqDocument = async (req, res) => {
  const { name, description } = req.body;
  const existingDocument = await Document.findOne({ name });
  if (existingDocument) {
    return res
      .status(400)
      .json({ message: "Document with this name already exists" });
  }
  try {
    const document = new Document({
      name,
      description,
    });
    await document.save();
    res
      .status(201)
      .json({ message: "Document created successfully", document });
  } catch (error) {
    console.error("Error creating documents: ", error);
    res.status(500).json({
      success: false,
      message: "Error creating documents",
      error: error.message,
    });
  }
};

//get all documents

exports.getDocuments = async (req, res) => {
  try {
    const docs = await Document.find();

    res.status(200).json({ message: "document fetched successfully", docs });
  } catch (error) {
    console.error("Error fetching document:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching document",
      error: error.message,
    });
  }
};
