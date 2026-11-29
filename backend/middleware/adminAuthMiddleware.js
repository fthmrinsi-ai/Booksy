const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const admin = await Admin.findById(decoded.id);
    console.log("ADMIN TOKEN DEBUG:", {
      decodedId: decoded.id,
      decodedRole: decoded.role,
      tokenVersionInJWT: decoded.tokenVersion,
      tokenVersionInDB: admin?.tokenVersion,
      adminFound: !!admin,
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Admin account not found",
      });
    }

    if (admin.tokenVersion !== decoded.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: "Admin session expired. Please login again.",
      });
    }

    req.admin = admin;

    next();
  } catch (error) {
    console.error("ADMIN AUTH ERROR:", error);

    return res.status(401).json({
      success: false,
      message: "Admin session expired. Please login again.",
    });
  }
};

module.exports = protectAdmin;
