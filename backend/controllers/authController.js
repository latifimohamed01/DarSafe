const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const generateToken = (id, username, role) => {
    return jwt.sign(
        { id, username, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
    );
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { username, password, role } = req.body;

        // Check if username already exists
        const usernameExists = await User.usernameExists(username);
        if (usernameExists) {
            return res.status(400).json({
                success: false,
                message: 'Username already taken'
            });
        }

        // Create user (default role is 'user' if not provided)
        const user = await User.create({
            username,
            password,
            role: role || 'user'
        });

        res.status(201).json({
            success: true,
            message: "Account created successfully. Pending admin approval.",
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { username, password } = req.body;

        // Check if user exists
        const user = await User.findByUsernameWithPassword(username);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Check password
        const isPasswordMatch = await User.comparePassword(password, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Check if user is active (waiting for admin approval)
        if (user.is_active === 0) {
            return res.status(403).json({
                success: false,
                message: 'Votre compte est en attente d\'approbation par un administrateur'
            });
        }

        // Generate token
        const token = generateToken(user.id, user.username, user.role);

        // Set cookie
        const cookieOptions = {
            expires: new Date(
                Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
            ),
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax'
        };

        res.status(200)
            .cookie('jwt', token, cookieOptions)
            .json({
                success: true,
                token,          // ← returned in body so Flutter/mobile can store it
                user: {
                    id: user.id,
                    username: user.username,
                    role: user.role
                }
            });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private (but can be public)
exports.logout = (req, res) => {
    res.cookie('jwt', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({
        success: true,
        message: 'Logged out successfully'
    });
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        // User is already attached to req by auth middleware
        res.status(200).json({
            success: true,
            user: {
                id: req.user.id,
                username: req.user.username,
                role: req.user.role
            }
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get user's personal QR Code
// @route   GET /api/auth/my-qrcode
// @access  Private
exports.getMyQRCode = async (req, res) => {
    try {
        const QRCode = require('qrcode');
        // We can just use the user's ID or username as their permanent QR token
        const qrData = JSON.stringify({ userId: req.user.id, username: req.user.username });
        const qrDataURL = await QRCode.toDataURL(qrData);

        res.status(200).json({
            success: true,
            qrCode: qrDataURL
        });
    } catch (error) {
        console.error('Get my QR code error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error generating QR code'
        });
    }
};

// @desc    Change password
// @route   POST /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Get user with password
        const user = await User.findByUsernameWithPassword(req.user.username);

        // Verify current password
        const isPasswordMatch = await User.comparePassword(currentPassword, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        await User.updatePassword(req.user.id, newPassword);

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update user (admin only or own profile)
// @route   PUT /api/auth/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, role } = req.body;

        // Check if user exists
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // If username is being changed, check if new username is taken
        if (username && username !== user.username) {
            const usernameExists = await User.usernameExists(username);
            if (usernameExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Username already taken'
                });
            }
        }

        const updates = {};
        if (username) updates.username = username;
        if (role) updates.role = role;

        const updatedUser = await User.update(id, updates);

        res.status(200).json({
            success: true,
            user: updatedUser
        });

    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Delete user (admin only)
// @route   DELETE /api/auth/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent deleting yourself
        if (parseInt(id) === req.user.id) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete your own account'
            });
        }

        const deleted = await User.delete(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all users (admin only)
// @route   GET /api/auth/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll();
        res.status(200).json({ success: true, users });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// @desc    Get all active users as contacts (for messaging)
// @route   GET /api/auth/contacts
// @access  Private (any authenticated user)
exports.getContacts = async (req, res) => {
    try {
        const db = require('../db');
        const contacts = await db.query(
            `SELECT id, username, role FROM users WHERE is_active = 1 AND id != ? ORDER BY username ASC`,
            [req.user.id]
        );
        res.status(200).json({ success: true, contacts });
    } catch (error) {
        console.error('Get contacts error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// @desc    Verify a resident by ID (for security scanner)
// @route   GET /api/auth/verify-resident/:id
// @access  Private (Admin/Security)
exports.verifyResident = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'Resident not found or invalid QR Code' });
        }

        if (user.is_active === 0) {
            return res.status(403).json({ success: false, message: 'Resident account is inactive' });
        }

        res.status(200).json({
            success: true,
            message: 'Welcome, the gate is opened',
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Verify resident error:', error);
        res.status(500).json({ success: false, message: 'Server error verifying resident' });
    }
};