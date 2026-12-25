const fs = require("fs");
const path = require("path");

// Product images are saved in the database as a path only, like
// "/assets/product_images/rose.jpg", without the server address.
// The address (BASE_URL) is added when the data is sent, so the same
// database works on localhost and on the live server.

const PRODUCT_IMAGE_FOLDER = path.join(process.cwd(), "statics", "product_images");

// Path to save in the database for an uploaded file
const productImagePath = (filename) => `/assets/product_images/${filename}`;

// Full URL to send to the frontend
const toImageUrl = (imagePath) => {
  if (!imagePath || /^https?:\/\//i.test(imagePath)) return imagePath;
  return `${process.env.BASE_URL}${imagePath}`;
};

// File on disk for a saved image (works for old full URLs too)
const productImageFile = (imagePath) => {
  const filename = path.basename(imagePath || "");
  return filename ? path.join(PRODUCT_IMAGE_FOLDER, filename) : null;
};

// Deletes a saved product image from disk, if it is there
const deleteProductImage = (imagePath) => {
  const file = productImageFile(imagePath);
  if (file && fs.existsSync(file)) {
    fs.unlinkSync(file);
  }
};

module.exports = { productImagePath, toImageUrl, deleteProductImage };
