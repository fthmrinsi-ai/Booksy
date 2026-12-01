const bcrypt = require("bcryptjs");
const User = require("../../models/User");
const generateOTP = require("../../utils/generateOTP");
const sendEmail = require("../../services/emailService");

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email",
      });
    }

    const otp = generateOTP();

    user.resetOTP = otp;
    user.resetOTPExpires = Date.now() + 10 * 60 * 1000;

    await user.save();

    await sendEmail(
      email,
      "Booksy Password Reset",
      `<h2>Your password reset OTP is ${otp}</h2>
       <p>This OTP expires in 10 minutes.</p>`,
    );

    res.json({
      success: true,
      message: "Password reset OTP sent to your email",
    });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.resetOTP !== otp || user.resetOTPExpires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    res.json({
      success: true,
      message: "OTP verified",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.resetOTP !== otp || user.resetOTPExpires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;

    user.resetOTP = null;
    user.resetOTPExpires = null;

    user.tokenVersion += 1;

    await user.save();

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Password reset failed",
    });
  }
};

const requestChangePasswordOTP = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // The authenticated middleware must set req.user.
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        success: false,
        message:
          "This account does not have a password. Use your account's sign-in method.",
      });
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match.",
      });
    }

    const isStrong =
      newPassword.length >= 8 &&
      /[A-Z]/.test(newPassword) &&
      /[a-z]/.test(newPassword) &&
      /\d/.test(newPassword) &&
      /[^A-Za-z0-9]/.test(newPassword);

    if (!isStrong) {
      return res.status(400).json({
        success: false,
        message:
          "Use at least 8 characters, uppercase and lowercase letters, a number, and a special character.",
      });
    }

    const sameAsCurrent = await bcrypt.compare(newPassword, user.password);

    if (sameAsCurrent) {
      return res.status(400).json({
        success: false,
        message: "Your new password must differ from your current password.",
      });
    }

    const otp = generateOTP();

    user.pendingPasswordHash = await bcrypt.hash(newPassword, 10);
    user.changePasswordOTP = otp;
    user.changePasswordOTPExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    try {
      await sendEmail(
        user.email,
        "Booksy Password Change Verification",
        `<h2>Your Booksy verification code is ${otp}</h2>
         <p>This code expires in 10 minutes.</p>
         <p>If you did not request this change, secure your account immediately.</p>`,
      );
    } catch (emailError) {
      user.pendingPasswordHash = null;
      user.changePasswordOTP = null;
      user.changePasswordOTPExpires = null;
      await user.save();

      throw emailError;
    }

    return res.json({
      success: true,
      message: "Verification code sent to your registered email.",
      email: user.email,
    });
  } catch (error) {
    console.error("Request change password OTP:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to send verification code.",
    });
  }
};

const verifyChangePasswordOTP = async (req, res) => {
  try {
    const { otp } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (
      !user.pendingPasswordHash ||
      !user.changePasswordOTP ||
      !user.changePasswordOTPExpires ||
      user.changePasswordOTPExpires.getTime() <= Date.now() ||
      user.changePasswordOTP !== String(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
    }

    user.password = user.pendingPasswordHash;
    user.pendingPasswordHash = null;
    user.changePasswordOTP = null;
    user.changePasswordOTPExpires = null;

    user.tokenVersion = (user.tokenVersion || 0) + 1;

    await user.save();

    return res.json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Verify change password OTP:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify code.",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "User deleted successfully",
      deletedUserId: id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete user",
    });
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
  deleteUser,
  verifyResetOTP,
  requestChangePasswordOTP,
  verifyChangePasswordOTP,
};
