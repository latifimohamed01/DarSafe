const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All incident routes require authentication

router.post('/', incidentController.createIncident);
router.get('/', incidentController.getIncidents);
router.put('/:id/status', incidentController.updateIncidentStatus);

module.exports = router;
