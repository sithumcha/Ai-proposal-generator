const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, referralCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    let referredByUser = null;
    let initialCredits = 10;

    // Check if a valid referral code was provided
    if (referralCode) {
      referredByUser = await User.findOne({ referralCode });
      if (referredByUser) {
        initialCredits = 50; // New user gets 50
      }
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: 'user',
      credits: initialCredits,
      referredBy: referredByUser ? referredByUser._id : null
    });

    if (user) {
      // If referred, reward the referrer as well
      if (referredByUser) {
        referredByUser.credits += 50;
        await referredByUser.save();
        console.log(`Granted 50 referral credits to ${referredByUser.email}`);
      }

      // Send Welcome Email
      try {
        const sendEmail = require('../utils/sendEmail');
        await sendEmail({
          email: user.email,
          subject: 'Welcome to ProposeAI! 🚀',
          html: `
            <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
              <h2 style="color: #4f46e5;">Welcome to ProposeAI, ${user.name}!</h2>
              <p>We are thrilled to have you on board. You've been granted <strong>10 Free Credits</strong> to start generating highly converting proposals, cover letters, and resume bullet points.</p>
              <p>To get started:</p>
              <ol>
                <li>Complete your Profile (Add your skills and bio)</li>
                <li>Paste a Job Description</li>
                <li>Let AI do the magic!</li>
              </ol>
              <br/>
              <p>Happy Freelancing!</p>
              <p><strong>- The ProposeAI Team</strong></p>
            </div>
          `
        });
      } catch (emailErr) {
        console.error('Failed to send welcome email', emailErr);
      }

      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        credits: user.credits,
        isPro: user.isPro,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (user && isMatch) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        credits: user.credits,
        isPro: user.isPro,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      credits: user.credits,
      isPro: user.isPro,
      role: user.role,
      referralCode: user.referralCode,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user account details
// @route   PUT /api/auth/account
// @access  Private
const updateUserAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      user.name = req.body.name || user.name;
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        credits: updatedUser.credits,
        isPro: updatedUser.isPro,
        role: updatedUser.role,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get User Analytics
// @route   GET /api/auth/analytics
// @access  Private
const getUserAnalytics = async (req, res) => {
  try {
    const History = require('../models/History');
    
    // Total generations
    const totalGenerations = await History.countDocuments({ user: req.user.id });

    // Generations grouped by type
    const stats = await History.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);

    const chartData = stats.map(stat => ({
      name: stat._id || 'Upwork/Fiverr Proposal',
      count: stat.count
    }));

    res.json({
      totalGenerations,
      chartData
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgotpassword
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ message: 'There is no user with that email' });
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    // Create reset url
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

    const message = `
      <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
        <h2 style="color: #4f46e5;">Password Reset Request</h2>
        <p>You requested a password reset. Please click the button below to reset your password.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Reset Password</a>
        </div>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Token',
        html: message,
      });

      res.status(200).json({ message: 'Email sent' });
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save({ validateBeforeSave: false });

      res.status(500).json({ message: 'Email could not be sent' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset Password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
const resetPassword = async (req, res) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid token or token expired' });
    }

    if (!req.body.password || req.body.password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      credits: user.credits,
      isPro: user.isPro,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateUserAccount,
  getUserAnalytics,
  forgotPassword,
  resetPassword
};
