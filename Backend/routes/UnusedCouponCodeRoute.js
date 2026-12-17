const express = require("express")
const {body} = require("express-validator")
const router = express.Router()
const verifyToken = require("../middleware/VerifyToken")

const {create_new_coupon, delete_coupon_code} = require("../controller/UnusedController")

router.post("/create-new-coupon-code", verifyToken, [
    body("name").isString().isLength({min:3, max:10}).withMessage("Coupon code must be of minimum length 3 and maximum length 10"),
    body("discount").isNumeric().withMessage("Discount must be numeric value"),
    body("maxDiscount").isNumeric().withMessage("Max Discount must be numeric value")
], create_new_coupon)

router.delete("/delete-coupon-code", verifyToken, [
    body("_id").isMongoId().withMessage("Id is invalid")
], delete_coupon_code)

module.exports = router