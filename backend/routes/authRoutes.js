const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, updateUserAccount, getUserAnalytics, forgotPassword, resetPassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');
const { registerSchema, loginSchema } = require('../utils/schemas');

router.post('/register', validate(registerSchema), registerUser);
router.post('/login', validate(loginSchema), loginUser);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);
router.get('/me', protect, getMe);
router.put('/account', protect, updateUserAccount);
router.get('/analytics', protect, getUserAnalytics);

module.exports = router;
