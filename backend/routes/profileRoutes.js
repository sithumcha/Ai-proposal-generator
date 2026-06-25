const express = require('express');
const router = express.Router();
const multer = require('multer');
const { getProfiles, createProfile, updateProfile, deleteProfile } = require('../controllers/profileController');
const { uploadCV } = require('../controllers/cvController');
const { protect } = require('../middleware/authMiddleware');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

router.route('/')
  .get(protect, getProfiles)
  .post(protect, createProfile);

router.route('/:id')
  .put(protect, updateProfile)
  .delete(protect, deleteProfile);

router.post('/upload-cv', protect, upload.single('cv'), uploadCV);

module.exports = router;
