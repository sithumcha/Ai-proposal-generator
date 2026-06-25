const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  profileName: {
    type: String,
    required: true,
    default: 'Default Profile'
  },
  skills: {
    type: [String],
    default: []
  },
  experienceLevel: {
    type: String,
    enum: ['Entry-level', 'Intermediate', 'Expert'],
    default: 'Entry-level'
  },
  bio: {
    type: String,
    default: ''
  },
  portfolioLinks: {
    type: [String],
    default: []
  }
}, { timestamps: true });

module.exports = mongoose.model('Profile', ProfileSchema);
