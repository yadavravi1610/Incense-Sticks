const express = require("express")
const {body} = require("express-validator")
const router = express.Router()
const { VerifyAdmin } = require("../middleware/VerifyToken")

const {create_new_coupon, get_all_coupon_codes, delete_coupon_code} = require("../controller/UnusedController")

router.post("/create-new-coupon-code", VerifyAdmin, [
    body("name").isString().isLength({min:3, max:10}).withMessage("Coupon code must be of minimum length 3 and maximum length 10"),
    body("discount").isNumeric().withMessage("Discount must be numeric value"),
    body("maxDiscount").isNumeric().withMessage("Max Discount must be numeric value")
], create_new_coupon)

router.get("/get-all-coupon-codes", VerifyAdmin, get_all_coupon_codes)

router.delete("/delete-coupon-code", VerifyAdmin, [
    body("_id").isMongoId().withMessage("Id is invalid")
], delete_coupon_code)

module.exports = router
