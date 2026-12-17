const razorpay = require("razorpay");

const instance = new razorpay({
  key_id: process.env.RAZORPAY_API_KEY,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const express = require("express");
const router = express.Router();

const { body, validationResult } = require("express-validator");
const {
  validatePaymentVerification,
} = require("razorpay/dist/utils/razorpay-utils");
const VerifyToken = require("../middleware/VerifyToken");
const UserModel = require("../models/User");
const CartModel = require("../models/Cart");
const UnusedCouponCodeModel = require("../models/UnusedCouponCode");
const UsedCouponCodeModel = require("../models/UsedCouponCode");

router.post(
  "/create-new-order",
  VerifyToken,
  body("coupon_code")
    .isString()
    .withMessage("Coupon code is required")
    .optional(),
  async (req, res) => {
    try {
      const erros = validationResult(req);
      if (!erros.isEmpty()) {
        return res.status(400).json({ errors: erros.array() });
      }

      const { coupon_code } = req.body;

      let total_amount = 0;
      let items = [];

      const exist_user = await UserModel.findOne({ _id: req.token._id });
      if (!exist_user) {
        return res
          .status(400)
          .json({ message: "User not exist", success: false });
      }

      const cart_data = await CartModel.findOne({ userId: exist_user._id });
      if (cart_data.length === 0) {
        return res
          .status(400)
          .json({ message: "Cart is Empty", success: false });
      }

      cart_data.map((ele) => {
        total_amount += ele.product_price * ele.quantity;
        items.push(`${ele.product_name} X ${ele.quantity}`);
      });

      const myNotes = {};

      items.map((ele, index) => {
        myNotes[`key${index + 1}`] = ele;
      });

      let final_discount = 0;

      if (coupon_code) {
        const exist_coupon = await UnusedCouponCodeModel.findOne({
          name: coupon_code,
        });
        if (!exist_coupon) {
          return res
            .status(400)
            .json({ message: "Coupon code does not exist", success: false });
        }

        const used_code = await UsedCouponCodeModel.findOne({
          name: coupon_code,
        });
        if (used_code) {
          return res
            .status(400)
            .json({ message: "Coupon Code is used", success: false });
        }

        const discount_price = (total_amount * exist_coupon.discount) / 100;
        if (discount_price > exist_coupon.maximum_discount) {
          final_discount = exist_coupon.maximum_discount;
        } else {
          final_discount = discount_price;
        }
      }

      const options = {
        amount: (total_amount - final_discount) * 100, // Amount is in currency subunits.
        currency: "INR",
        notes: myNotes,
      };
      instance.orders.create(options, function (err, order) {
        return res
          .status(200)
          .json({ message: "Order created", success: true, data: order });
      });
    } catch (error) {
      console.log(error);
      return res
        .status(500)
        .json({ message: "Internal Server Error", success: false });
    }
  },
);

router.post(
  "/verify-payment-status",
  [
    body("razorpayOrderId")
      .isString()
      .withMessage("Razorpay order id is required"),
    body("razorpayPaymentId")
      .isString()
      .withMessage("Razorpay payment id is required"),
    body("razorpaySignature")
      .isString()
      .withMessage("Razorpay signature is required"),
    body("name").isString().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("mobile_no")
      .isMobilePhone("en-IN")
      .withMessage("Valid mobile number is required"),
    body("address").isString().withMessage("Address is required"),
    body("city").isString().withMessage("City is required"),
    body("pincode").isPostalCode().withMessage("Valid pincode is required"),
    body("state").isString().withMessage("State is required"),
    body("total_amount").isNumeric().withMessage("Total amount is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const exist_user = await UserModel.findOne({ _id: req.token._id });
      if (!exist_user) {
        return res
          .status(400)
          .json({ message: "User not exist", success: false });
      }
      const flag = validatePaymentVerification(
        { order_id: razorpayOrderId, payment_id: razorpayPaymentId },
        razorpaySignature,
        process.env.RAZORPAY_KEY_SECRET,
      );
      const {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        name,
        email,
        mobile_no,
        address,
        city,
        pincode,
        state,
        total_amount,
      } = req.body;

      const cart_data = await CartModel.findOne({ userId: exist_user._id });

      const order_details = cart_data.map((ele) => {
        return {
          product_id: ele.product_id,
          product_name: ele.product_name,
          quantity: ele.quantity,
          product_price: ele.product_price,
          product_image: ele.product_image,
        };
      });

      const new_order = new OrderModel({
        userId: exist_user._id,
        order_details: order_details,
        name: name,
        email: email,
        mobile_no: mobile_no,
        address: address,
        city: city,
        pincode: pincode,
        state: state,
        total_amount: total_amount,
        razorpayOrderId: razorpayOrderId,
        razorpayPaymentId: razorpayPaymentId,
        razorpaySignature: razorpaySignature,
      });

      await new_order.save();

      await CartModel.deleteMany({ userId: exist_user._id });

cart_data.map(async(ele) => {
        return await ProductModel.findOneAndUpdate(
          { _id: ele.product_id },
          { $inc: { stock: -ele.quantity } },
          { new: true },
        );
      });

    } catch (error) {
      return res
        .status(500)
        .json({ message: "Internal Server Error", success: false });
    }
  },
);

module.exports = router;
