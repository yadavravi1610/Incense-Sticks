const jwt = require("jsonwebtoken");

// Checks the token sent in the "token" header and puts its payload on req.token.
// Admin tokens carry `adminId`, user tokens carry `_id`.
const VerifyToken = (req, res, next) => {
  const token = req.headers.token;
  if (!token) {
    return res
      .status(401)
      .json({ message: "Invalid Authentication", success: false });
  }

  try {
    req.token = jwt.verify(token, process.env.SECRET_KEY);
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Invalid or expired token", success: false });
  }
};

// Only lets admin tokens through.
const VerifyAdmin = (req, res, next) => {
  VerifyToken(req, res, () => {
    if (!req.token.adminId) {
      return res
        .status(403)
        .json({ message: "Admin access only", success: false });
    }
    next();
  });
};

// Only lets customer (user) tokens through.
const VerifyUser = (req, res, next) => {
  VerifyToken(req, res, () => {
    if (!req.token._id) {
      return res
        .status(403)
        .json({ message: "User access only", success: false });
    }
    next();
  });
};

module.exports = VerifyToken;
module.exports.VerifyAdmin = VerifyAdmin;
module.exports.VerifyUser = VerifyUser;
