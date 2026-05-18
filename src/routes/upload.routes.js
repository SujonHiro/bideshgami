const router = require("express").Router();
const upload = require("../middleware/fileUpload");
const { uploadFile } = require("../controller/upload.controller");

router.post("/", upload.single("file"), uploadFile);

module.exports = router;
