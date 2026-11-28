const express = require("express");

const {
  signup,
  login,
  verifyEmail,
  googleLogin,
  logout,
} = require("../../controllers/user/authController");

const { protectUser } = require("../../middleware/authMiddleware");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleLogin);
router.post("/verify-email", verifyEmail);
router.post("/logout", protectUser, logout);

module.exports = router;
