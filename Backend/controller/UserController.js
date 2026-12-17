
const { validationResult} = require("express-validator");
const bcrypt = require("bcrypt");
const UserModel = require("../models/User");
const jwt = require("jsonwebtoken");
const OTPModel = require("../models/OTP");
const sendotptoemail  = require("../services/otpgenerate");

const create_new_user = async(req, res) => {
    try {
        const erros = validationResult(req);
        if(!erros.isEmpty()){
            return res.status(400).json({errors: erros.array()})
        }

        const { name, email, mobile_no, password, confirm_password,OTP } = req.body;

        const exist_email = await UserModel.findOne({ email: email });
        if (exist_email) {
            return res
                .status(400)
                .json({ message: "Email already exists", success: false });
        }

        const exist_otp = await OTPModel.find({ email: email }).sort({ _id: -1 }).limit(1);
        
        if (exist_otp[0].otp!==OTP) {
            return res.status(400).json({ message: "Invalids OTP", success: false });
        } 
        

        const exist_mobile_no = await UserModel.findOne({ mobile_no: mobile_no });
        if (exist_mobile_no) {
            return res
                .status(400)
                .json({ message: "Mobile number already exists", success: false });
        }    

        if (password !== confirm_password) {
            return res
                .status(400)
                .json({ message: "Password does not match", success: false });
        }

        const saltRounds = 15;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const new_user =new UserModel({
            name: name,
            email: email,
            mobile_no: mobile_no,
            password: hashedPassword,
        })

        await new_user.save();
        return res.status(200).json({
            message: "User created successfully",
            success: true,
        })
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error", success:false})
    }
}

const user_login = async(req,res)=>{
    try{
        const erros = validationResult(req);
        if(!erros.isEmpty())
            return res.status(400).json({errors: erros.array()})

            const {email,password} = req.body

        const exist_email = await UserModel.findOne({email: email});
        if(!exist_email){
            return res.status(400).json({message: "Email does not exist", success: false});
        }

        const isMatch = await bcrypt.compare(password, exist_email.password);

        if(!isMatch){
            return res.status(400).json({message: "Invalid credentials", success: false});
        }
        const token = jwt.sign({_id: exist_email._id, email: exist_email.email}, process.env.SECRET_KEY);
        return res.status(200).json({message: "Login successful", success: true, token: token});
    }catch(err){
        
        return res.status(500).json({message: err.message, success: false});
    }
}

const generate_otp =  async (req, res) => {
    try {
        const erros = validationResult(req);
        if(!erros.isEmpty())
            return res.status(400).json({errors: erros.array()}
        )

        const {email} = req.body

        const exist_email = await UserModel.findOne({email: email});
        if(!exist_email){
            sendotptoemail(email);
            
            return res.status(200).json({message:"OTP sent successfully", success:true})
        }
        
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({message:"Internal Server Error", success:false})
    }
}

module.exports = {
    create_new_user, user_login, generate_otp
}