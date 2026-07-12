const multer = require("multer");
const { fileTypeFromBuffer } = require("file-type");

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "application/pdf",
]);

const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 5,
  },
  fileFilter: async (req, file, cb) => {
    try {
      if (!ALLOWED_TYPES.has(file.mimetype)) {
        return cb(new Error("Only image and PDF files are allowed!"), false);
      }
      const type = await fileTypeFromBuffer(file.buffer);
      if (!type || !ALLOWED_TYPES.has(type.mime)) {
        return cb(new Error("File content does not match allowed types"), false);
      }
      cb(null, true);
    } catch (error) {
      cb(new Error("File validation failed"), false);
    }
  },
});

module.exports = upload;
