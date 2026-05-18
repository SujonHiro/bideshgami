const cloudinary = require("../config/cloudinary");

const uploadFile = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { resource_type: "auto" },
      (error, result) => {
        if (error) {
          return res.status(500).json({
            message: "File upload to Cloudinary failed",
            error: error.message,
          });
        }
        res.status(200).json({
          message: "File uploaded successfully",
          file: result.secure_url,
        });
      }
    );

    uploadStream.end(req.file.buffer);
  } catch (error) {
    res.status(500).json({
      message: "File upload failed",
      error: error.message,
    });
  }
};

module.exports = { uploadFile };