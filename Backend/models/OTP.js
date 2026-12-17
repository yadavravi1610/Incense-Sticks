const mongoose = require('mongoose');

const OTPSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
    },
    otp: {
        type: Number,
        required: true, 
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 600, // OTP expires after 5 minutes (300 seconds)
    },
},{timestamps:true})

const OTPModel = mongoose.model("is_db_otp",OTPSchema);    

module.exports = OTPModel