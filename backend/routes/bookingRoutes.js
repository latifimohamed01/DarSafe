const express = require('express');
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getAvailableAreas,
    getAllBookings
} = require('../controllers/bookingController');

const { protect  } = require('../middleware/authMiddleware');

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/available', protect, getAvailableAreas);
router.get('/', protect,  getAllBookings);
module.exports = router;
