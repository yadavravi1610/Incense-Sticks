const transporter = require("./nodemailer");
const OTPModel = require("../models/OTP");

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();

}

// Saves a new OTP for this email and mails it. Returns true if the mail was sent.
const sendotptoemail = async(email)=>{
  try {

      const otp = generateOtp()
  const new_OTP = new OTPModel({
    email: email,
    otp: otp,
  })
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
  return true;
  } catch (error) {
    console.log(error);
    return false;
  }
}

module.exports = sendotptoemail;
