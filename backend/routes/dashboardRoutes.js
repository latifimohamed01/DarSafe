const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // Ensure user is authenticated

router.get('/stats', dashboardController.getDashboardStats);

module.exports = router;
