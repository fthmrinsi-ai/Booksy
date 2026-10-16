const express = require("express");

const {
  adminLogin,
  forgotPassword,
  verifyOTP,
  resetPassword,
  adminLogout,
} = require("../../controllers/admin/adminAuthController");

const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");

const router = express.Router();


// Admin Login
router.post("/login", adminLogin);


// Forgot Password
router.post("/forgot-password", forgotPassword);


// Verify OTP
router.post("/verify-otp", verifyOTP);


// Reset Password
router.post("/reset-password", resetPassword);


// Logout
router.post("/logout", adminAuthMiddleware, adminLogout);


module.exports = router;