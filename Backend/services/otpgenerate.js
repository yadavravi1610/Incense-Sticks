const transporter = require("./nodemailer");
const OTPModel = require("../models/OTP");

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();

}

const sendotptoemail = async(email,req,res)=>{
  try {
     if(typeof email==="undefined"){
      return res.status(400).json({message: "Email is required"})
    }

      const otp = generateOtp()
  const new_OTP = new OTPModel({
    email: email,
    otp: otp,
  })
  console.log("OTP generated:", otp);
  console.log("New OTP document:", new_OTP);
  await new_OTP.save();
  const info = await transporter.sendMail({
    from: `"Ravi Incense Sticks" <${process.env.SMTP_USER}>`, // sender address
    to: email, // list of recipients
    subject: "Your OTP from Ravi Incense Sticks", // subject line// plain text body
    html: `
    <!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      margin: 0;
      padding: 20px;
      background: #f2f4f8;
      font-family: Arial, sans-serif;
    }
    .box {
      max-width: 400px;
      margin: auto;
      background: #ffffff;
      padding: 30px;
      border-radius: 10px;
      text-align: center;
    }
    h2 {
      color: #333333;
    }
    p {
      color: #666666;
      font-size: 15px;
    }
    .otp {
      display: inline-block;
      margin: 20px 0;
      padding: 12px 24px;
      font-size: 30px;
      font-weight: bold;
      letter-spacing: 8px;
      color: #3b4fd8;
      background: #eef0fc;
      border-radius: 8px;
    }
    .note {
      font-size: 12px;
      color: #999999;
    }
  </style>
</head>
<body>
  <div class="box">
    <h2>Your OTP Code</h2>
    <p>Use this code to verify your account:</p>
    <div class="otp">${otp}</div>
    <p>This code expires in 10 minutes.</p>
    <p class="note">If you didn't request this, ignore this email.</p>
  </div>
</body>
</html>
    `, // HTML body
  });
  } catch (error) {
    console.log(error);
  }
}

module.exports = sendotptoemail;
