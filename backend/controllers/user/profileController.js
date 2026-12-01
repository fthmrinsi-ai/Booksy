const User = require("../../models/User");
const generateOTP = require("../../utils/generateOTP");
const sendEmail = require("../../services/emailService");
const generateReferralCode = require("../../utils/generateReferralCode");

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    if (!user.referralCode) {
      user.referralCode = await generateReferralCode();
      await user.save();
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        address: user.address,
        city: user.city,
        state: user.state,
        zip: user.zip,
        country: user.country,
        profileImage: user.profileImage,
        referralCode: user.referralCode,
      },
    });
  } catch (error) {
    console.error("Get Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load profile",
    });
  }
};
const updateProfile = async (req, res) => {
  try {
    const { name, contact, address, city, state, zip, country, profileImage } =
      req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined) user.name = name;
    if (contact !== undefined) user.contact = contact;
    if (address !== undefined) user.address = address;
    if (city !== undefined) user.city = city;
    if (state !== undefined) user.state = state;
    if (zip !== undefined) user.zip = zip;
    if (country !== undefined) user.country = country;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        address: user.address,
        city: user.city,
        state: user.state,
        zip: user.zip,
        country: user.country,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Profile update failed",
    });
  }
};

const requestEmailChange = async (req, res) => {
  try {
    const { newEmail } = req.body;

    if (!newEmail) {
      return res.status(400).json({
        success: false,
        message: "New email is required",
      });
    }

    const email = newEmail.trim().toLowerCase();

    // Check if the new email is already used
    const existingUser = await User.findOne({
      email,
      _id: { $ne: req.user.id },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    // If same email, no OTP needed
    const currentUser = await User.findById(req.user.id);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (currentUser.email === email) {
      return res.status(400).json({
        success: false,
        message: "This is already your current email",
      });
    }

    const otp = generateOTP();

    currentUser.pendingEmail = email;
    currentUser.emailChangeOTP = otp;
    currentUser.emailChangeOTPExpires = new Date(Date.now() + 10 * 60 * 1000);

    await currentUser.save();

    await sendEmail(
      email,
      "Booksy Email Change Verification",
      `
        <h2>Booksy Email Verification</h2>
        <p>Your OTP for changing your Booksy email address is:</p>
        <h1>${otp}</h1>
        <p>This OTP will expire in 10 minutes.</p>
      `,
    );

    return res.status(200).json({
      success: true,
      message: "OTP sent to your new email address",
    });
  } catch (error) {
    console.error("Request Email Change Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send email verification OTP",
    });
  }
};
const verifyEmailChange = async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({
        success: false,
        message: "OTP is required",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.pendingEmail) {
      return res.status(400).json({
        success: false,
        message: "No email change request found",
      });
    }

    if (!user.emailChangeOTP || !user.emailChangeOTPExpires) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP",
      });
    }

    if (user.emailChangeOTPExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP",
      });
    }

    if (user.emailChangeOTP !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // Check again before changing email
    const existingUser = await User.findOne({
      email: user.pendingEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    // Change email only after OTP verification
    user.email = user.pendingEmail;

    user.pendingEmail = null;
    user.emailChangeOTP = null;
    user.emailChangeOTPExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email address updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Verify Email Change Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to verify email change",
    });
  }
};
module.exports = {
  getProfile,
  updateProfile,
  requestEmailChange,
  verifyEmailChange,
};
