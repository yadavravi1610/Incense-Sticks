const mongoose = require('mongoose');

const UnusedCouponCodeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    discount:{
        type: Number,
        required: true, 
    },
    maximum_discount:{
        type: Number,
        required: true, 
    },
},{timestamps:true})

const UnusedCouponCodeModel = mongoose.model("is_db_unused_coupon_code",UnusedCouponCodeSchema);    

module.exports = UnusedCouponCodeModel