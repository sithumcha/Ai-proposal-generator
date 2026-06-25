const Plan = require('../models/Plan');

// @desc    Get all active plans
// @route   GET /api/plans
// @access  Public
const getActivePlans = async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ amountCents: 1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all plans (including inactive)
// @route   GET /api/plans/admin
// @access  Private/Admin
const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ amountCents: 1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a plan
// @route   POST /api/plans
// @access  Private/Admin
const createPlan = async (req, res) => {
  try {
    const { name, type, credits, price, amountCents, discountCents, iconType, features, popular, isActive } = req.body;

    const plan = new Plan({
      name,
      type,
      credits: type === 'subscription' ? null : credits,
      price,
      amountCents,
      discountCents: discountCents || 0,
      iconType,
      features,
      popular: popular || false,
      isActive: isActive !== undefined ? isActive : true
    });

    const createdPlan = await plan.save();
    res.status(201).json(createdPlan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a plan
// @route   PUT /api/plans/:id
// @access  Private/Admin
const updatePlan = async (req, res) => {
  try {
    const { name, type, credits, price, amountCents, discountCents, iconType, features, popular, isActive } = req.body;

    const plan = await Plan.findById(req.params.id);

    if (plan) {
      plan.name = name || plan.name;
      plan.type = type || plan.type;
      plan.credits = type === 'subscription' ? null : (credits !== undefined ? credits : plan.credits);
      plan.price = price || plan.price;
      plan.amountCents = amountCents !== undefined ? amountCents : plan.amountCents;
      plan.discountCents = discountCents !== undefined ? discountCents : plan.discountCents;
      plan.iconType = iconType || plan.iconType;
      plan.features = features || plan.features;
      plan.popular = popular !== undefined ? popular : plan.popular;
      plan.isActive = isActive !== undefined ? isActive : plan.isActive;

      const updatedPlan = await plan.save();
      res.json(updatedPlan);
    } else {
      res.status(404).json({ message: 'Plan not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a plan
// @route   DELETE /api/plans/:id
// @access  Private/Admin
const deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);

    if (plan) {
      await plan.deleteOne();
      res.json({ message: 'Plan removed' });
    } else {
      res.status(404).json({ message: 'Plan not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getActivePlans,
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan
};
