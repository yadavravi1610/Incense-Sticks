const jwt = require("jsonwebtoken");

const VerifyToken = (req, res, next) => {
  try {
    const token = req.headers.token; // Assuming the token is sent in the Authorization header as "Bearer <token>"
    if (!token) {
      return res
        .status(500)
        .json({ message: "Invalid Authentication", success: false });
    }

    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    if (!decoded) {
      return res
        .status(500)
        .json({ message: "Invalid Authentication", success: false });
    }

    req.token = decoded;
    next();
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

module.exports = VerifyToken;
