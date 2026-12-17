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
    message:{
        type:String,
        required:true
    }
    
}, {timestamps:true})

const ContactModel = mongoose.model("is_db_contact", AdminSchema);

module.exports = ContactModel