const Template = require('../models/Template');

// @desc    Get all templates
// @route   GET /api/templates
// @access  Private
const getTemplates = async (req, res) => {
  try {
    const templates = await Template.find({}).sort({ createdAt: -1 });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTemplates
};
