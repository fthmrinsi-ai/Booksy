const bcrypt = require("bcryptjs");
const Admin = require("../../models/Admin");
const generateToken = require("../../utils/generateToken");
const generateOTP = require("../../utils/generateOTP");
const sendEmail = require("../../services/emailService");

// ADMIN LOGIN

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find admin
    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check password
    const isPasswordCorrect = await bcrypt.compare(password, admin.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password",
      });
    }

    // Generate token
    const token = generateToken(admin._id, "admin", admin.tokenVersion);

    res.status(200).json({
      success: true,
      message: "Admin login successful",

      token,

      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Admin Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
};

// ADMIN FORGOT PASSWORD

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "No admin account found with this email",
      });
    }

    // Generate OTP
    const otp = generateOTP();

    admin.resetOTP = otp;
    admin.resetOTPExpires = Date.now() + 10 * 60 * 1000;

    await admin.save();

    // Send OTP
    await sendEmail(
      email,
      "Booksy Admin Password Reset",
      `
        <h2>Booksy Admin Password Reset</h2>

        <p>Your password reset OTP is:</p>

        <h1>${otp}</h1>

        <p>This OTP will expire in 10 minutes.</p>

        <p>If you did not request this, please ignore this email.</p>
      `,
    );

    res.status(200).json({
      success: true,
      message: "OTP sent to your email",
    });
  } catch (error) {
    console.error("Admin Forgot Password Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to send OTP",
    });
  }
};

// VERIFY ADMIN OTP

const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    // Check OTP
    if (
      admin.resetOTP !== otp ||
      !admin.resetOTPExpires ||
      admin.resetOTPExpires < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Admin Verify OTP Error:", error);

    res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

// ADMIN RESET PASSWORD

const resetPassword = async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    if (!email || !otp || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    // Check OTP again
    if (
      admin.resetOTP !== otp ||
      !admin.resetOTPExpires ||
      admin.resetOTPExpires < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    admin.password = hashedPassword;

    // Remove OTP
    admin.resetOTP = null;
    admin.resetOTPExpires = null;

    // Invalidate previous sessions
    admin.tokenVersion += 1;

    await admin.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Admin Reset Password Error:", error);

    res.status(500).json({
      success: false,
      message: "Password reset failed",
    });
  }
};

// ADMIN LOGOUT

const adminLogout = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);

    if (admin) {
      // Invalidate current token
      admin.tokenVersion += 1;

      await admin.save();
    }

    res.status(200).json({
      success: true,
      message: "Admin logged out successfully",
    });
  } catch (error) {
    console.error("Admin Logout Error:", error);

    res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};
const getAdminDetails = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id).select(
      "name email createdAt updatedAt",
    );

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found",
      });
    }

    res.status(200).json({
      success: true,
      admin,
    });
  } catch (error) {
    console.error("Get Admin Details Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch admin details",
    });
  }
};

const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

    if (!strongPassword.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must include uppercase, lowercase, number, and special character",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      admin.password,
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    admin.tokenVersion += 1;
    admin.resetOTP = null;
    admin.resetOTPExpires = null;

    await admin.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    console.error("Change Admin Password Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change password",
    });
  }
};

module.exports = {
  adminLogin,
  forgotPassword,
  verifyOTP,
  resetPassword,
  adminLogout,
  getAdminDetails,
  changeAdminPassword,
};
