const express = require('express');
const router = express.Router();
const multer = require('multer');
const { generateContent, getHistory, deleteHistory, refineContent, parseResume, toggleFavorite } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  }
});
const { aiRateLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validationMiddleware');
const { generateContentSchema } = require('../utils/schemas');

router.post('/generate', protect, aiRateLimiter, validate(generateContentSchema), generateContent);
router.post('/refine', protect, aiRateLimiter, refineContent);
router.post('/parse-resume', protect, upload.single('resume'), parseResume);
router.get('/history', protect, getHistory);
router.put('/history/:id/favorite', protect, toggleFavorite);
router.delete('/history/:id', protect, deleteHistory);

module.exports = router;
