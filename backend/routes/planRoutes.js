const express = require('express');
const router = express.Router();
const {
  getActivePlans,
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan
} = require('../controllers/planController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public route to get active plans
router.get('/', getActivePlans);

// Admin routes for managing plans
router.route('/admin')
  .get(protect, admin, getAllPlans)
  .post(protect, admin, createPlan);

router.route('/admin/:id')
  .put(protect, admin, updatePlan)
  .delete(protect, admin, deletePlan);

module.exports = router;
