const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
    register,
    login,
    logout,
    getMe,
    changePassword,
    updateUser,
    deleteUser,
    getAllUsers,
    getContacts,
    getMyQRCode,
    verifyResident
} = require('../controllers/authController');
const { protect, authorize, isOwnerOrAdmin } = require('../middleware/authMiddleware');

// Validation rules
const registerValidation = [
    body('username')
        .notEmpty()
        .withMessage('Username is required')
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
        .withMessage('Password must contain at least one letter and one number'),
    body('role')
        .optional()
        .isIn(['admin', 'resident', 'agent de securité', 'agent de maintenance'])
        .withMessage('Le rôle doit être admin, resident, agent de securité, ou agent de maintenance')
];

const loginValidation = [
    body('username')
        .notEmpty()
        .withMessage('Username is required'),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

const changePasswordValidation = [
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),
    body('newPassword')
        .isLength({ min: 6 })
        .withMessage('New password must be at least 6 characters')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
        .withMessage('New password must contain at least one letter and one number')
];

const updateUserValidation = [
    body('username')
        .optional()
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    body('role')
        .optional()
        .isIn(['user', 'admin', 'moderator'])
        .withMessage('Role must be either user, admin, or moderator')
];

// Public routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.post('/logout', logout);

// Protected routes (any authenticated user)
router.get('/me', protect, getMe);
router.get('/my-qrcode', protect, getMyQRCode);
router.get('/contacts', protect, getContacts);
router.post('/change-password', protect, changePasswordValidation, changePassword);

// Verify Resident QR Code (for security/admin)
router.get('/verify-resident/:id', protect, authorize('admin', 'security', 'agent de securité'), verifyResident);

// Admin only routes
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/users/:id', protect, authorize('admin'), updateUserValidation, updateUser);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;