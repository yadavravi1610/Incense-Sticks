const { validationResult } = require("express-validator");
const AdminModel = require("../models/Admin");
const UnusedCouponCodeModel = require("../models/UnusedCouponCode");

const create_new_coupon = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, discount, maxDiscount } = req.body;

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if (!exist_admin) {
      return res
        .status(401)
        .json({ message: "Invalid Authentication", success: false });
    }

    const exist_coupon_code = await UnusedCouponCodeModel.findOne({ name: name });
    if (exist_coupon_code) {
      return res
        .status(400)
        .json({ message: "Coupon code already exist", success: false });
    }

    const new_coupon_code = await UnusedCouponCodeModel.create({
      name: name,
      discount: discount,
      maximum_discount: maxDiscount,
    });

    return res.status(200).json({
      message: "Coupon code created successfully",
      success: true,
      data: new_coupon_code,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const get_all_coupon_codes = async (req, res) => {
  try {
    const coupons = await UnusedCouponCodeModel.find().sort({ _id: -1 });
    return res.status(200).json({
      message: "Coupon codes fetched successfully",
      success: true,
      data: coupons,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const delete_coupon_code = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { _id } = req.body;

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if (!exist_admin) {
      return res
        .status(401)
        .json({ message: "Invalid Authentication", success: false });
    }

    const exist_coupon_code = await UnusedCouponCodeModel.findOne({ _id: _id });
    if (!exist_coupon_code) {
      return res
        .status(400)
        .json({ message: "Coupon code does not exist", success: false });
    }

    await UnusedCouponCodeModel.deleteOne({ _id: _id });
    return res
      .status(200)
      .json({ message: "Coupon code deleted successfully", success: true });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

module.exports = { create_new_coupon, get_all_coupon_codes, delete_coupon_code };
