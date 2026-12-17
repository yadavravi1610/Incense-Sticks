const express = require('express');
const router = express.Router();

const {body, validationResult} = require("express-validator");
const VerifyToken = require('../middleware/VerifyToken');
const { add_to_cart, remove_from_cart, get_cart_items} = require("../controller/CartController");

router.post("/add-to-cart", VerifyToken,[
    body("product_id").isMongoId().withMessage("Invalid Product ID"),
    body("quantity").isInt({min: 1}).withMessage("Quantity must be a positive integer")
], add_to_cart);


router.delete("/remove-from-cart", VerifyToken,[
    body("product_id").isMongoId().withMessage("Invalid Product ID"),
], remove_from_cart);

router.get("/get-cart-items", VerifyToken, get_cart_items);

module.exports = router