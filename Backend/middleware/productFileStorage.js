const multer = require("multer");
const { v4} = require("uuid");
const path = require("path");
const fs = require("fs");
const uploadDirectory = path.join(process.cwd(), "statics", "product_images");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (!fs.existsSync(uploadDirectory)) {
      fs.mkdirSync(uploadDirectory);
    }

    cb(null, uploadDirectory);
  },
  filename: function (req, file, cb) {
    const extensionName = path.extname(file.originalname);
    cb(null, Date.now() + v4()  + extensionName);
  },
});

const upload = multer({ storage: storage });

module.exports = upload;
