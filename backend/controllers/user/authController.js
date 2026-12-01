const bcrypt = require("bcryptjs");
const User = require("../../models/User");
const generateToken = require("../../utils/generateToken");
const generateOTP = require("../../utils/generateOTP");
const sendEmail = require("../../services/emailService");
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const generateReferralCode = require("../../utils/generateReferralCode");

const signup = async (req, res) => {
  try {
    const { name, email, password, referralId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }
    let referredBy = null;

    if (referralId && referralId.trim()) {
      const enteredCode = referralId.trim().toUpperCase();

      console.log("========== REFERRAL DEBUG ==========");
      console.log("Entered code:", enteredCode);

      const referrer = await User.findOne({
        $or: [{ referralCode: enteredCode }, { referralId: enteredCode }],
      });

      console.log("Found referrer:", referrer);

      if (!referrer) {
        const allUsers = await User.find(
          {},
          { name: 1, referralId: 1, referralCode: 1 },
        );

        console.log("Existing referral records:", allUsers);

        return res.status(400).json({
          success: false,
          message: "Invalid referral code",
        });
      }

      referredBy = referrer._id;
    }
    const ownReferralCode = await generateReferralCode();

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOTP();

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      referralCode: ownReferralCode,
      referredBy,

      isEmailVerified: false,
      verificationOTP: otp,
      verificationOTPExpires: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendEmail(
      normalizedEmail,
      "Booksy Email Verification",
      `Your Booksy verification OTP is ${otp}. It will expire in 10 minutes.`,
    );

    res.status(201).json({
      success: true,
      message:
        "Account created successfully. Verification OTP sent to your email.",
      email: user.email,
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
      });
    }

    if (!user.verificationOTP || !user.verificationOTPExpires) {
      return res.status(400).json({
        success: false,
        message: "Verification OTP not found. Please request a new OTP.",
      });
    }

    if (user.verificationOTPExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (user.verificationOTP !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    user.isEmailVerified = true;
    user.verificationOTP = null;
    user.verificationOTPExpires = null;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now login.",
    });
  } catch (error) {
    console.error("Verify Email Error:", error);

    res.status(500).json({
      success: false,
      message: "Email verification failed",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }
    if (!user.password) {
      return res.status(400).json({
        success: false,
        message: "This account uses Google Login. Please continue with Google.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password",
      });
    }

    user.isActive = true;
    user.lastLogin = new Date();

    if (!user.referralCode) {
      user.referralCode = await generateReferralCode();
    }
    await user.save();

    const token = generateToken(user._id, "user", user.tokenVersion);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};
const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
    }

    // Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const googleId = payload.sub;
    const email = payload.email?.toLowerCase().trim();
    const name = payload.name;
    const profileImage = payload.picture || "";

    if (!email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified",
      });
    }

    let user = await User.findOne({ googleId });

    if (!user) {
      user = await User.findOne({ email });

      if (user) {
        if (user.googleId && user.googleId !== googleId) {
          return res.status(409).json({
            success: false,
            message: "This email is linked to another Google account.",
          });
        }

        user.googleId = googleId;
        user.isEmailVerified = true;

        if (!user.profileImage && profileImage) {
          user.profileImage = profileImage;
        }

        user.verificationOTP = null;
        user.verificationOTPExpires = null;
      }
    }
    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        profileImage,
        referralCode: await generateReferralCode(),
        isEmailVerified: true,
        isActive: true,
        lastLogin: new Date(),
      });
    }
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }
    user.isActive = true;
    user.lastLogin = new Date();

    if (!user.referralCode) {
      user.referralCode = await generateReferralCode();
    }

    await user.save();
    const token = generateToken(user._id, "user", user.tokenVersion);

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Google login error:", error);

    return res.status(401).json({
      success: false,
      message: "Google authentication failed. Please try again.",
    });
  }
};
const logout = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      user.isActive = false;
      user.tokenVersion += 1;

      await user.save();
    }

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};

module.exports = { signup, login, logout, googleLogin, verifyEmail };
