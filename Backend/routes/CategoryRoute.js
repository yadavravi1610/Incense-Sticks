const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const VerifyToken = require("../middleware/VerifyToken");
const {
  create_new_category,
  get_all_categories,
  update_category,
  delete_category,
} = require("../controller/CategoryController");
const CategoryModel = require("../models/Category");

router.post(
  "/create-new-category",
  VerifyToken,
  [
    body("name")
      .isLength({ min: 2, max: 100 })
      .withMessage("Category name is required"),
  ],
  create_new_category,
);

router.get("/get-all-categories", VerifyToken, get_all_categories);

router.put(
  "/update-category",
  VerifyToken,
  [
    body("_id").isMongoId().withMessage("Invalid category id"),
    body("name")
      .isLength({ min: 2, max: 100 })
      .withMessage("Category name is required"),
  ],
  update_category,
);

router.delete(
  "/delete-category",
  VerifyToken,
  [body("_id").isMongoId().withMessage("Invalid category id")],
  delete_category
);

module.exports = router;
