const express = require("express");
const router = express.Router();
const { body} = require("express-validator");
const { create_new_admin, admin_login } = require("../controller/AdminController");

router.post("/create-new-admin", [
    body("name").isLength({min:2, max:26}).withMessage("Name must be between 2 and 50 characters"),
    body("email").isEmail().withMessage("Invalid email address"),
    body("mobile_no").isMobilePhone("").withMessage("Invalid mobile number"),
    body("password").isLength({min:6, max:26}).withMessage("Password must be between 6 and 26 characters"),
    body("confirm_password").isLength({min:6, max:26}).withMessage("Confirm password must be between 6 and 26 characters & Same"),
], create_new_admin);


router.post("/admin-login",[
    body("email").isEmail().withMessage("Invalid email address"),
    body("password").isLength({min:6, max:26}).withMessage("Password must be between 6 and 26 characters"),
], admin_login)

module.exports = router;
