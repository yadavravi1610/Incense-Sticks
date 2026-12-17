const express = require("express");
const router = express.Router();
const { body} = require("express-validator");
const { create_new_user, user_login, generate_otp } = require("../controller/UserController");

router.post("/create-new-user",[
    body("name").isString().isLength({min:2, max:50}).withMessage("Name must be between 2 and 50 characters"),
    body("email").isEmail().withMessage("Invalid email address"),
    body("mobile_no").isNumeric().withMessage("Invalid mobile number").isLength({min:10, max:10}).withMessage("Invalid mobile number"),
    body("password").isLength({min:6, max:26}).withMessage("Password must be between 6 and 26 characters"), 
    body("confirm_password").isLength({min:6, max:26}).withMessage("Confirm password must be between 6 and 26 characters & Same"),
    body("OTP").isInt().isLength({min:6, max:6}).withMessage("Invalid OTPs"),
], create_new_user);

router.post("/generate-otp",[
    body("email").isEmail().withMessage("Invalid email address"),
],generate_otp);

router.post("/user-login",[
    body("email").isEmail().withMessage("Invalid email address"),
    body("password").isLength({min:6, max:26}).withMessage("Password must be between 6 and 26 characters"),
],user_login );

module.exports = router