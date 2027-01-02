const razorpay = require("razorpay");
const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const {
  validatePaymentVerification,
} = require("razorpay/dist/utils/razorpay-utils");

const { VerifyAdmin, VerifyUser } = require("../middleware/VerifyToken");
const UserModel = require("../models/User");
const CartModel = require("../models/Cart");
const OrderModel = require("../models/Order");
const ProductModel = require("../models/Product");
const UnusedCouponCodeModel = require("../models/UnusedCouponCode");
const UsedCouponCodeModel = require("../models/UsedCouponCode");

const instance = new razorpay({
  key_id: process.env.RAZORPAY_API_KEY,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Works out the discount for a coupon code, or returns an error message.
const getCouponDiscount = async (coupon_code, total_amount) => {
  const exist_coupon = await UnusedCouponCodeModel.findOne({ name: coupon_code });
  if (!exist_coupon) {
    return { error: "Coupon code does not exist" };
  }

  const used_code = await UsedCouponCodeModel.findOne({ name: coupon_code });
  if (used_code) {
    return { error: "Coupon Code is used" };
  }

  const discount_price = (total_amount * exist_coupon.discount) / 100;
  return {
    coupon: exist_coupon,
    discount: Math.min(discount_price, exist_coupon.maximum_discount),
  };
};

// Checks a coupon against the shopper's cart before checkout, so the cart page
// can show the discount. The order itself checks the coupon again.
router.post(
  "/check-coupon",
  VerifyUser,
  body("coupon_code").trim().notEmpty().withMessage("Please enter a coupon code"),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { coupon_code } = req.body;
      const cart_data = await CartModel.find({ userId: req.token._id });
      if (cart_data.length === 0) {
        return res.status(400).json({ message: "Cart is Empty", success: false });
      }

      const total_amount = cart_data.reduce((sum, ele) => sum + ele.product_price * ele.quantity, 0);
      const result = await getCouponDiscount(coupon_code, total_amount);
      if (result.error) {
        return res.status(400).json({ message: result.error, success: false });
      }

      return res.status(200).json({
        message: "Coupon applied",
        success: true,
        data: {
          coupon_code: result.coupon.name,
          discount_percent: result.coupon.discount,
          maximum_discount: result.coupon.maximum_discount,
          discount: result.discount,
          total_amount: total_amount,
        },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Internal Server Error", success: false });
    }
  },
);

router.post(
  "/create-new-order",
  VerifyUser,
  body("coupon_code").optional().isString().withMessage("Coupon code must be text"),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { coupon_code } = req.body;

      const exist_user = await UserModel.findOne({ _id: req.token._id });
      if (!exist_user) {
        return res.status(400).json({ message: "User not exist", success: false });
      }

      const cart_data = await CartModel.find({ userId: exist_user._id });
      if (cart_data.length === 0) {
        return res.status(400).json({ message: "Cart is Empty", success: false });
      }

      let total_amount = 0;
      const notes = {};
      cart_data.forEach((ele, index) => {
        total_amount += ele.product_price * ele.quantity;
        // Razorpay allows at most 15 notes; keep one free for the coupon.
        if (index < 14) {
          notes[`item${index + 1}`] = `${ele.product_name} X ${ele.quantity}`;
        }
      });

      let final_discount = 0;
      if (coupon_code) {
        const result = await getCouponDiscount(coupon_code, total_amount);
        if (result.error) {
          return res.status(400).json({ message: result.error, success: false });
        }
        final_discount = result.discount;
        notes.coupon_code = coupon_code;
      }

      const order = await instance.orders.create({
        // Razorpay wants a whole number of paise.
        amount: Math.round((total_amount - final_discount) * 100),
        currency: "INR",
        notes: notes,
      });

      return res.status(200).json({
        message: "Order created",
        success: true,
        data: order,
        total_amount: total_amount,
        discount: final_discount,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Internal Server Error", success: false });
    }
  },
);

router.post(
  "/verify-payment-status",
  VerifyUser,
  [
    body("razorpayOrderId").isString().withMessage("Razorpay order id is required"),
    body("razorpayPaymentId").isString().withMessage("Razorpay payment id is required"),
    body("razorpaySignature").isString().withMessage("Razorpay signature is required"),
    body("name").isString().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("mobile_no").isMobilePhone("en-IN").withMessage("Valid mobile number is required"),
    body("address").isString().withMessage("Address is required"),
    body("city").isString().withMessage("City is required"),
    body("pincode").isPostalCode("IN").withMessage("Valid pincode is required"),
    body("state").isString().withMessage("State is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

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
      } = req.body;

      const exist_user = await UserModel.findOne({ _id: req.token._id });
      if (!exist_user) {
        return res.status(400).json({ message: "User not exist", success: false });
      }

      const isValid = validatePaymentVerification(
        { order_id: razorpayOrderId, payment_id: razorpayPaymentId },
        razorpaySignature,
        process.env.RAZORPAY_KEY_SECRET,
      );
      if (!isValid) {
        return res
          .status(400)
          .json({ message: "Payment verification failed", success: false });
      }

      const already_saved = await OrderModel.findOne({ razorpay_order_id: razorpayOrderId });
      if (already_saved) {
        return res
          .status(200)
          .json({ message: "Order already placed", success: true, data: already_saved });
      }

      // Take the amount and coupon from Razorpay itself, not from the browser.
      const razorpay_order = await instance.orders.fetch(razorpayOrderId);
      const total_amount = razorpay_order.amount / 100;
      const coupon_code = razorpay_order.notes && razorpay_order.notes.coupon_code;

      const cart_data = await CartModel.find({ userId: exist_user._id });
      if (cart_data.length === 0) {
        return res.status(400).json({ message: "Cart is Empty", success: false });
      }

      const order_details = cart_data.map((ele) => ({
        product_id: ele.product_id,
        product_name: ele.product_name,
        quantity: ele.quantity,
        product_price: ele.product_price,
        product_image: ele.product_image,
      }));

      const new_order = await OrderModel.create({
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
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
      });

      await Promise.all(
        cart_data.map((ele) =>
          ProductModel.updateOne({ _id: ele.product_id }, { $inc: { stock: -ele.quantity } }),
        ),
      );

      await CartModel.deleteMany({ userId: exist_user._id });

      if (coupon_code) {
        const coupon = await UnusedCouponCodeModel.findOne({ name: coupon_code });
        if (coupon) {
          await UsedCouponCodeModel.create({
            userId: exist_user._id,
            name: coupon.name,
            discount: coupon.discount,
            maximum_discount: coupon.maximum_discount,
          });
        }
      }

      return res
        .status(200)
        .json({ message: "Order placed successfully", success: true, data: new_order });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Internal Server Error", success: false });
    }
  },
);

// Orders of the logged-in customer.
router.get("/get-my-orders", VerifyUser, async (req, res) => {
  try {
    const orders = await OrderModel.find({ userId: req.token._id }).sort({ _id: -1 });
    return res.status(200).json({ message: "Orders fetched", success: true, data: orders });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
});

// All orders, for the admin dashboard.
router.get("/get-all-orders", VerifyAdmin, async (req, res) => {
  try {
    const orders = await OrderModel.find().sort({ _id: -1 });
    return res.status(200).json({ message: "Orders fetched", success: true, data: orders });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
});

module.exports = router;
