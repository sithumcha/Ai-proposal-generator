const User = require('../models/User');
const History = require('../models/History');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const plan = req.query.plan || 'all';

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (plan === 'pro') {
      query.isPro = true;
    } else if (plan === 'free') {
      query.isPro = false;
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalUsers = await User.countDocuments(query);
    const totalPages = Math.ceil(totalUsers / limit);

    res.json({
      users,
      totalUsers,
      totalPages,
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get admin statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalProUsers = await User.countDocuments({ isPro: true });
    const totalGenerations = await History.countDocuments({});

    // Optional: Get generation counts by type
    const proposalsCount = await History.countDocuments({ type: 'Upwork/Fiverr Proposal' });
    const resumePointsCount = await History.countDocuments({ type: 'Tailored Resume Bullet Points' });

    // Chart Data (Last 7 Days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const signupsChart = await User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const generationsChart = await History.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalUsers,
      totalProUsers,
      totalGenerations,
      proposalsCount,
      resumePointsCount,
      chartData: {
        signups: signupsChart,
        generations: generationsChart
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Manually add credits to a user
// @route   PUT /api/admin/users/:id/credits
// @access  Private/Admin
const addCredits = async (req, res) => {
  try {
    const { credits } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.credits += Number(credits);
    await user.save();
    
    // Create an Admin Notification for tracking
    const Notification = require('../models/Notification');
    try {
      await Notification.create({
        title: 'Credits Manually Granted 🎁',
        message: `Admin granted ${credits} credits to ${user.name} (${user.email}).`,
        type: 'system',
        relatedUser: user._id
      });
    } catch (err) {}

    // Emit real-time notification
    req.app.get('io').to(user._id.toString()).emit('notification', {
      type: 'credits_added',
      message: `An admin just gifted you ${credits} credits!`,
      credits: user.credits
    });

    res.json({ message: `Successfully added ${credits} credits to ${user.name}`, credits: user.credits });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle PRO status for a user manually
// @route   PUT /api/admin/users/:id/plan
// @access  Private/Admin
const updateUserPlan = async (req, res) => {
  try {
    const { isPro } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.isPro = isPro;
    if (isPro) {
      user.subscriptionStatus = 'active';
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      user.currentPeriodEnd = oneMonthFromNow;
    } else {
      user.subscriptionStatus = 'canceled';
      user.currentPeriodEnd = null;
    }
    await user.save();
    
    // Create an Admin Notification for tracking
    const Notification = require('../models/Notification');
    try {
      await Notification.create({
        title: 'Plan Manually Updated ⚙️',
        message: `Admin changed ${user.name} PRO status to ${isPro ? 'Active' : 'Inactive'}.`,
        type: 'system',
        relatedUser: user._id
      });
    } catch (err) {}

    // Emit real-time notification
    req.app.get('io').to(user._id.toString()).emit('notification', {
      type: 'plan_updated',
      message: `An admin changed your PRO status to ${isPro ? 'Active' : 'Inactive'}.`,
      isPro: user.isPro
    });

    res.json({ message: `Successfully updated ${user.name}'s plan`, isPro: user.isPro });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  getAdminStats,
  addCredits,
  updateUserPlan
};
