const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // Ensure user is authenticated

router.post('/', eventController.createEvent);
router.get('/', eventController.getEvents);
router.put('/:id/status', eventController.updateEventStatus);

module.exports = router;
