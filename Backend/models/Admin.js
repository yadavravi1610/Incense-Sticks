const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    mobile_no:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    loginHistory:{
        type:[Date],
        required:true,
        default:[]
    }
    
    
}, {timestamps:true})

const AdminModel = mongoose.model("is_db_admin", AdminSchema);

module.exports = AdminModel