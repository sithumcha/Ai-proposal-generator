const Profile = require('../models/Profile');

// @desc    Get user profiles
// @route   GET /api/profile
// @access  Private
const getProfiles = async (req, res) => {
  try {
    const profiles = await Profile.find({ user: req.user.id });
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create user profile
// @route   POST /api/profile
// @access  Private
const createProfile = async (req, res) => {
  try {
    const { profileName, skills, experienceLevel, bio, portfolioLinks } = req.body;

    const profileFields = {
      user: req.user.id,
      profileName: profileName || 'Default Profile',
      skills: skills || [],
      experienceLevel: experienceLevel || 'Entry-level',
      bio: bio || '',
      portfolioLinks: portfolioLinks || []
    };

    const profile = new Profile(profileFields);
    await profile.save();
    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile/:id
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { profileName, skills, experienceLevel, bio, portfolioLinks } = req.body;

    let profile = await Profile.findById(req.params.id);

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    // Make sure user owns profile
    if (profile.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const profileFields = {
      profileName: profileName || profile.profileName,
      skills: skills || profile.skills,
      experienceLevel: experienceLevel || profile.experienceLevel,
      bio: bio || profile.bio,
      portfolioLinks: portfolioLinks || profile.portfolioLinks
    };

    profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { $set: profileFields },
      { new: true }
    );

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user profile
// @route   DELETE /api/profile/:id
// @access  Private
const deleteProfile = async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    if (profile.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await profile.deleteOne();
    res.json({ id: req.params.id, message: 'Profile deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProfiles,
  createProfile,
  updateProfile,
  deleteProfile
};
