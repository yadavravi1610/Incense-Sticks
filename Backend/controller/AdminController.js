const express = require("express");
const AdminModel = require("../models/Admin");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {validationResult } = require("express-validator");

const create_new_admin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, mobile_no, password, confirm_password } = req.body;

    const exist_email = await AdminModel.findOne({ email: email });
    if (exist_email) {
      return res
        .status(400)
        .json({ message: "Email already exists", success: false });
    }

    const exist_mobile_no = await AdminModel.findOne({ mobile_no: mobile_no });
    if (exist_mobile_no) {
      return res
        .status(400)
        .json({ message: "Mobile number already exists", success: false });
    }

    if (password !== confirm_password) {
      return res
        .status(400)
        .json({ message: "Password does not match", success: false });
    }

    const saltRounds = 15;
    const encryptedPassword = await bcrypt.hash(password, saltRounds);

    const newAdmin = new AdminModel({
      name: name,
      email: email,
      mobile_no: mobile_no,
      password: encryptedPassword,
      loginHistory: Date.now(),
    });
    await newAdmin.save();

    return res
      .status(200)
      .json({ message: "Admin created successfully", success: true });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const admin_login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const exist_email = await AdminModel.findOne({ email: email });
    if (!exist_email) {
      return res
        .status(400)
        .json({ message: "Email does not exist", success: false });
    }

   const isMatch = await bcrypt.compare(password, exist_email.password);

    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Invalid credentials", success: false });
    }
    const token = jwt.sign(
      { adminId: exist_email._id, email: exist_email.email },
      process.env.SECRET_KEY,
    );

    // console.log("Token:", token); // Log the token to the console

    exist_email.loginHistory.push(Date.now());
    await exist_email.save();

    return res
      .status(200)
      .json({ message: "Login successful", success: true, token: token });

  } catch (err) {
    console.log(err)
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

module.exports = {
  create_new_admin,
  admin_login,
};
