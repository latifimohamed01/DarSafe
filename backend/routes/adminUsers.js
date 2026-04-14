const express = require('express');
const router = express.Router();
const AdminUserController = require('../controllers/adminUserController');

router.get('/', AdminUserController.getAllUsers);
router.get('/pending', AdminUserController.getPendingUsers);
router.post('/', AdminUserController.createUser);
router.put('/:id', AdminUserController.updateUser);
router.put('/:id/password', AdminUserController.updatePassword);
router.delete('/:id', AdminUserController.deleteUser);
router.patch('/:id/status', AdminUserController.toggleStatus);

module.exports = router;