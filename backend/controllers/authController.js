const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const generateOtp = require("../utils/generateOtp");
const { sendOtpEmail } = require("../utils/sendEmail");
const { sendErrorResponse, sendSuccess } = require("../utils/errorHandler");

// Register a new student and send OTP for email verification.
const signup = async (req, res) => {
  try {
    const payload = req.body || {};
    const { name, email, password, studentId, course } = payload;
    const profilePicture = req.file ? req.file.path : "";

    if (!name || !email || !password || !studentId || !course) {
      return sendErrorResponse(res, 400, "All signup fields are required");
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      if (existing.isVerified) {
        return sendErrorResponse(res, 400, "Email already registered");
      } else {
        // User exists but is not verified. Delete the old unverified record to allow re-registration.
        await User.deleteOne({ _id: existing._id });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      studentId,
      course,
      profilePicture,
      otp,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

      try {
        await sendOtpEmail(user.email, otp);
        return sendSuccess(res, 201, { message: "Signup successful. Verify OTP sent to email." });
      } catch (mailError) {
        console.error("Error sending OTP email:", mailError);
        // In local/dev setups SMTP may be unavailable; log OTP and return it for easy testing
        if (process.env.NODE_ENV !== "production") {
          console.log(`[DEV] OTP for ${user.email}: ${otp}`);
          return sendSuccess(res, 201, { 
            message: "Signup successful. Email delivery failed in dev mode - OTP shown below.",
            devOtp: otp 
          });
        }
        return sendErrorResponse(res, 500, "Signup created but OTP email failed. Try again later.");
      }
  } catch (error) {
    return sendErrorResponse(res, 500, "Signup failed", error);
  }
};

// Verify the OTP to activate login access.
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });

    if (!user) return sendErrorResponse(res, 404, "User not found");
    if (user.isVerified) return sendErrorResponse(res, 400, "User already verified");
    if (user.otp !== otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return sendErrorResponse(res, 400, "Invalid or expired OTP");
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpiresAt = null;
    await user.save();

    return sendSuccess(res, 200, { message: "Email verified successfully" });
  } catch (error) {
    return sendErrorResponse(res, 500, "OTP verification failed", error);
  }
};

// Log in verified students and return JWT.
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });

    if (!user) return sendErrorResponse(res, 404, "User not found");
    if (!user.isVerified) return sendErrorResponse(res, 401, "Verify email via OTP first");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return sendErrorResponse(res, 401, "Invalid credentials");

    return sendSuccess(res, 200, {
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        course: user.course,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    return sendErrorResponse(res, 500, "Login failed", error);
  }
};

// Regenerate and send OTP for users who are registered but not verified.
const resendOtp = async (req, res) => {
  try {
    const email = (req.body?.email || "").toLowerCase();
    if (!email) return sendErrorResponse(res, 400, "Email is required");

    const user = await User.findOne({ email });
    if (!user) return sendErrorResponse(res, 404, "User not found");
    if (user.isVerified) return sendErrorResponse(res, 400, "User is already verified");

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

      try {
        await sendOtpEmail(user.email, otp);
        return sendSuccess(res, 200, { message: "New OTP sent to your email" });
      } catch (mailError) {
        console.error("Error resending OTP email:", mailError);
        // In local/dev setups SMTP may be unavailable; log OTP and return it for easy testing
        if (process.env.NODE_ENV !== "production") {
          console.log(`[DEV] OTP for ${user.email}: ${otp}`);
          return sendSuccess(res, 200, { 
            message: "OTP regenerated. Email delivery failed in dev mode - OTP shown below.",
            devOtp: otp 
          });
        }
        return sendErrorResponse(res, 500, "OTP generated but email could not be sent");
      }
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not resend OTP", error);
  }
};

module.exports = { signup, verifyOtp, login, resendOtp };
