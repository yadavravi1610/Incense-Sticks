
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

        // Latest OTP sent to this email (OTPs expire on their own after 10 minutes).
        const exist_otp = await OTPModel.findOne({ email: email }).sort({ _id: -1 });
        if (!exist_otp || exist_otp.otp !== Number(OTP)) {
            return res.status(400).json({ message: "Invalid or expired OTP", success: false });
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

        const saltRounds = 12; // 15 took about 2 seconds per signup; 12 is still safe and much faster
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const new_user =new UserModel({
            name: name,
            email: email,
            mobile_no: mobile_no,
            password: hashedPassword,
        })

        await new_user.save();
        await OTPModel.deleteMany({ email: email });
        return res.status(200).json({
            message: "User created successfully",
            success: true,
        })
    } catch (error) {
        console.log(error);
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
        
        console.log(err);
        return res.status(500).json({message: "Internal Server Error", success: false});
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
        if(exist_email){
            return res.status(400).json({message:"Email already registered, please login", success:false})
        }

        const sent = await sendotptoemail(email);
        if(!sent){
            return res.status(500).json({message:"Could not send OTP, try again", success:false})
        }
        return res.status(200).json({message:"OTP sent successfully", success:true})

    } catch (error) {
        console.log(error);
        return res.status(500).json({message:"Internal Server Error", success:false})
    }
}

module.exports = {
    create_new_user, user_login, generate_otp
}