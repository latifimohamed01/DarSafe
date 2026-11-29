const express = require('express');
const router = express.Router();
const visitorController = require('../controllers/visitorController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Add a visitor (Residents & Admins)
router.post('/', protect, visitorController.addVisitor);

// Get visitors for the logged-in user
router.get('/', protect, visitorController.getVisitors);

// Verify a visitor QR Code (Security/Admin only ideally, but we will protect it)
// Usually the scanner app logs in as a security guard
router.post('/verify', protect, authorize('admin', 'security', 'agent de securité'), visitorController.verifyVisitor);

// Delete a visitor (Admin only)
router.delete('/:id', protect, authorize('admin'), visitorController.deleteVisitor);

module.exports = router;
