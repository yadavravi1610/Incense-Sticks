
const express = require("express");
const router = express.Router();
const { body, query, validationResult } = require("express-validator");

const { VerifyAdmin } = require("../middleware/VerifyToken");
const upload = require("../middleware/productFileStorage");
const {create_new_product, get_all_products, delete_specific_product, update_product_details, update_product_images} = require("../controller/ProductController")


router.post("/create-new-product", VerifyAdmin, upload.array("myFiles", 4),[
  body("productname").isString().isLength({ min: 2, max: 150 }).withMessage("Product name is required"),
  body("brandname").isString().isLength({ min: 2, max: 150 }).withMessage("Brand name is required"),
  body("category").isString().isLength({ min: 2, max: 150 }).withMessage("Category is required"),
  body("fragrance_type").isString().isLength({ min: 2, max: 150 }).withMessage("Fragrance type is required"),
  body("mrp").isNumeric().withMessage("MRP is required"),
  body("discount_rate").isNumeric().withMessage("Discount rate is required"),
  body("actual_price").isNumeric().withMessage("Actual price is required"),
  body("stock").isNumeric().withMessage("Stock is required"),
  body("product_description").isLength({ min: 2, max: 350 }).withMessage("Product description is required"),
  body("burning_time").isLength({ min: 2, max: 150 }).withMessage("Burning time is required"),
  body("number_of_sticks").isNumeric().withMessage("Number of sticks is required"),
  body("weight").isLength({ min: 2, max: 150 }).withMessage("Weight is required"),
  body("material").isLength({ min: 2, max: 150 }).withMessage("Material is required"),
], create_new_product);


router.get("/get-all-products",  [
  query("search").isString().isLength({ max: 100 }).withMessage("Invalid Search").optional(),
],get_all_products);

router.delete("/delete_specific-product", VerifyAdmin,[
  body("_id").isMongoId().withMessage("Invalid product id"),
], delete_specific_product);

router.put("/update-product-details",VerifyAdmin,[
  body("_id").isMongoId().withMessage("Invalid product id"),
  body("productname").isString().isLength({ min: 2, max: 150 }).withMessage("Product name is required"),
  body("brandname").isString().isLength({ min: 2, max: 150 }).withMessage("Brand name is required"),
  body("category").isString().isLength({ min: 2, max: 150 }).withMessage("Category is required"),
  body("fragrance_type").isString().isLength({ min: 2, max: 150 }).withMessage("Fragrance type is required"),
  body("mrp").isNumeric().withMessage("MRP is required"),
  body("discount_rate").isNumeric().withMessage("Discount rate is required"),
  body("actual_price").isNumeric().withMessage("Actual price is required"),
  body("stock").isNumeric().withMessage("Stock is required"),
  body("product_description").isLength({ min: 2, max: 350 }).withMessage("Product description is required"),
  body("burning_time").isString().isLength({ min: 2, max: 150 }).withMessage("Burning time is required"),
  body("number_of_sticks").isNumeric().withMessage("Number of sticks is required"),
  body("weight").isLength({ min: 2, max: 150 }).withMessage("Weight is required"),
  body("material").isLength({ min: 2, max: 150 }).withMessage("Material is required"),
], update_product_details);


router.put("/update-product-image", 
  VerifyAdmin,
   upload.single("myFiles"),[
  body("_id").isMongoId().withMessage("Invalid product id"),
  body("index").isNumeric().withMessage("Invalid index"),
],update_product_images)

module.exports = router;
