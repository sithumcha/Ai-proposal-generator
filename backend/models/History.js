const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobDescription: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['Upwork/Fiverr Proposal', 'Tailored Resume Bullet Points', 'Cover Letter', 'LinkedIn Outreach', 'Interview Prep'],
    required: true
  },
  generatedContent: {
    type: String,
    required: true
  },
  generationParameters: {
    type: Map,
    of: String
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('History', HistorySchema);
