const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,    
    },
    mobile_no: {
        type: String,
        required: true,
        unique: true,    
    },
    password: {
        type: String,
        required: true,
    },
    
},{timestamps:true})
    
const UserModel = mongoose.model("is_db_user_details",UserSchema);

module.exports = UserModel