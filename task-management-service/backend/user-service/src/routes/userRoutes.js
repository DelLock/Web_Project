const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/profile', protect, authController.getProfile);

module.exports = router;