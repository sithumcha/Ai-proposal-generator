const express = require('express');
const router = express.Router();
const { getAllUsers, getAdminStats, addCredits, updateUserPlan } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/users', protect, admin, getAllUsers);
router.get('/stats', protect, admin, getAdminStats);
router.put('/users/:id/credits', protect, admin, addCredits);
router.put('/users/:id/plan', protect, admin, updateUserPlan);

module.exports = router;
