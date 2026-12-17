const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true    
    },
    
},{timestamps:true})

const CategoryModel = mongoose.model("is_db_category", CategorySchema);

module.exports = CategoryModel