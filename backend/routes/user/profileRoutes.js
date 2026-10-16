const express = require("express");

const {
  getProfile,
  updateProfile,
  requestEmailChange,
  verifyEmailChange,
} = require("../../controllers/user/profileController");

const { protectUser } = require("../../middleware/authMiddleware");

const router = express.Router();

router.get("/", protectUser, getProfile);

router.put("/", protectUser, updateProfile);
router.post("/request-email-change", protectUser, requestEmailChange);

router.post("/verify-email-change", protectUser, verifyEmailChange);
module.exports = router;
