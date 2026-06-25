const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const { getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');

router.route('/')
  .get(protect, admin, getNotifications);

router.route('/read-all')
  .put(protect, admin, markAllAsRead);

router.route('/:id/read')
  .put(protect, admin, markAsRead);

module.exports = router;
