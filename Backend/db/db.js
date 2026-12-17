const mongoose = require('mongoose');

const dbToConnect= async() =>{
    try{
        await mongoose.connect(process.env.MONGO_URL)
        console.log("Database connected successfully");
    }
    catch(err){
        console.error("Error connecting to database:", err);
    }
}

module.exports = dbToConnect;