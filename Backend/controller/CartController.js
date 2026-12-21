const UserModel = require("../models/User");
const ProductModel = require("../models/Product");
const CartModel = require("../models/Cart");
const { validationResult } = require("express-validator");

// User tokens are signed with { _id, email } in UserController.user_login.

const add_to_cart = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { product_id } = req.body;
    const quantity = Number(req.body.quantity);

    const existUser = await UserModel.findOne({ _id: req.token._id });
    if (!existUser) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const existProduct = await ProductModel.findOne({ _id: product_id });
    if (!existProduct) {
      return res.status(404).json({ message: "Product not found", success: false });
    }

    // Look up this product in THIS user's cart only.
    const exist_cart = await CartModel.findOne({
      userId: existUser._id,
      product_id: product_id,
    });

    const newQuantity = (exist_cart ? exist_cart.quantity : 0) + quantity;
    if (newQuantity > existProduct.stock) {
      return res.status(400).json({
        message: `Only ${existProduct.stock} in stock`,
        success: false,
      });
    }

    if (exist_cart) {
      exist_cart.quantity = newQuantity;
      const updated_cart = await exist_cart.save();
      return res
        .status(200)
        .json({ message: "Product added to cart", success: true, data: updated_cart });
    }

    const new_cart = await CartModel.create({
      userId: existUser._id,
      product_id: product_id,
      quantity: quantity,
      product_name: existProduct.productname,
      product_price: existProduct.actual_price,
      product_image: existProduct.images[0],
    });
    return res
      .status(200)
      .json({ message: "Product added to cart", success: true, data: new_cart });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

const remove_from_cart = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { product_id } = req.body;

    const existUser = await UserModel.findOne({ _id: req.token._id });
    if (!existUser) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const deleted = await CartModel.findOneAndDelete({
      userId: existUser._id,
      product_id: product_id,
    });
    if (!deleted) {
      return res
        .status(404)
        .json({ message: "Product not found in cart", success: false });
    }

    return res.status(200).json({ message: "Product removed from cart", success: true });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

const get_cart_items = async (req, res) => {
  try {
    const existUser = await UserModel.findOne({ _id: req.token._id });
    if (!existUser) {
      return res.status(404).json({ message: "User not found", success: false });
    }
    const cartItems = await CartModel.find({ userId: existUser._id }).populate("product_id");
    return res.status(200).json({ message: "Cart Items", success: true, data: cartItems });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

module.exports = { add_to_cart, remove_from_cart, get_cart_items };
