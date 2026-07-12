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
    });
  }
};

exports.getAllCountries = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [countries, total] = await Promise.all([
      CountryModel.find().skip(skip).limit(limit).sort({ name: 1 }),
      CountryModel.countDocuments(),
    ]);

    res.status(200).json({
      countries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching countries:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching countries",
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
    });
  }
};

//get allCategory list
exports.getAllCategory = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [categories, total] = await Promise.all([
      CategoryModel.find().skip(skip).limit(limit).sort({ name: 1 }),
      CategoryModel.countDocuments(),
    ]);

    res.status(200).json({
      message: "Categories fetched successfully",
      categories,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching categories",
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
    });
  }
};

//get allWorkType list
exports.getAllWorkType = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [workTypes, total] = await Promise.all([
      WorkTypeModel.find().skip(skip).limit(limit).sort({ workTypeName: 1 }),
      WorkTypeModel.countDocuments(),
    ]);

    res.status(200).json({
      message: "WorkTypes fetched successfully",
      workTypes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching workTypes:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching workTypes",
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
    });
  }
};

//get all documents

exports.getDocuments = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      Document.find().skip(skip).limit(limit).sort({ name: 1 }),
      Document.countDocuments(),
    ]);

    res.status(200).json({
      message: "document fetched successfully",
      docs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching document:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching document",
    });
  }
};
