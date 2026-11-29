const express = require('express');
const router = express.Router();

const {
    createSharedArea,
    getAllSharedAreas,
    updateSharedArea,
    deleteSharedArea
} = require('../controllers/sharedAreaController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.post('/', protect, authorize('admin'),upload.array('images', 5), createSharedArea);
router.get('/', protect, getAllSharedAreas);
router.put('/:id', protect, authorize('admin'), updateSharedArea);
router.delete('/:id', protect, authorize('admin'), deleteSharedArea);

module.exports = router;
