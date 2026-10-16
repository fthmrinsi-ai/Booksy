const express = require("express");

const { protectUser } = require("../../middleware/authMiddleware");
const {
  forgotPassword,
  verifyResetOTP,
  resetPassword,
  requestChangePasswordOTP,
  verifyChangePasswordOTP,
} = require("../../controllers/user/passwordController");

const router = express.Router();

router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyResetOTP);
router.post("/reset-password", resetPassword);
router.post(
  "/change-password/request-otp",
  protectUser,
  requestChangePasswordOTP,
);

router.post(
  "/change-password/verify-otp",
  protectUser,
  verifyChangePasswordOTP,
);

module.exports = router;
