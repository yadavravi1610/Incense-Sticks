const mongoose = require('mongoose');

const UsedCouponCodeSchema = new mongoose.Schema({
    userId: {
    type: String,
    ref: "is_db_user_details",
    required: true,
  },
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

const UsedCouponCodeModel = mongoose.model("is_db_used_coupon_code",UsedCouponCodeSchema);    

module.exports = UsedCouponCodeModel