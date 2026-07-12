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
          console.error("Cloudinary upload error:", error);
          return res.status(500).json({
            message: "File upload to Cloudinary failed",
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
    console.error("File upload error:", error);
    res.status(500).json({
      message: "File upload failed",
    });
  }
};

module.exports = { uploadFile };