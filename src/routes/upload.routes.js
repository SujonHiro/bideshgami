const router = require("express").Router();
const upload = require("../middleware/fileUpload");
const { uploadFile } = require("../controller/upload.controller");
const isAuth = require("../middleware/isAuth");
const authorize = require("../middleware/authorize");

router.post("/", isAuth, authorize("upload:file"), upload.single("file"), uploadFile);

module.exports = router;
