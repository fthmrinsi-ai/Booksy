const express = require("express");

const {
  adminLogin,
  forgotPassword,
  verifyOTP,
  resetPassword,
  adminLogout,
  getAdminDetails,
  changeAdminPassword,
} = require("../../controllers/admin/adminAuthController");

const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");

const router = express.Router();

router.post("/login", adminLogin);

router.post("/forgot-password", forgotPassword);

router.post("/verify-otp", verifyOTP);

router.post("/reset-password", resetPassword);

router.get("/details", adminAuthMiddleware, getAdminDetails);

router.put("/change-password", adminAuthMiddleware, changeAdminPassword);

router.post("/logout", adminAuthMiddleware, adminLogout);

module.exports = router;
