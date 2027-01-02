const express = require('express');
const router = express.Router();

const {body, validationResult} = require("express-validator");
const { VerifyUser } = require("../middleware/VerifyToken");
const { add_to_cart, remove_from_cart, get_cart_items, update_cart_quantity } = require("../controller/CartController");

router.post("/add-to-cart", VerifyUser,[
    body("product_id").isMongoId().withMessage("Invalid Product ID"),
    body("quantity").isInt({min: 1}).withMessage("Quantity must be a positive integer")
], add_to_cart);


router.delete("/remove-from-cart", VerifyUser,[
    body("product_id").isMongoId().withMessage("Invalid Product ID"),
], remove_from_cart);

router.get("/get-cart-items", VerifyUser, get_cart_items);

router.put("/update-quantity", VerifyUser, [
    body("product_id").isMongoId().withMessage("Invalid Product ID"),
    body("quantity").isInt({min: 1}).withMessage("Quantity must be a positive integer")
], update_cart_quantity);

module.exports = router