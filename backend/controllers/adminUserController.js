const User = require('../models/User');

class AdminUserController {
    static async getAllUsers(req, res) {
        try {
            const users = await User.findAll();
            res.json(users);
        } catch (error) {
            console.error('Get users error:', error);
            res.status(500).json({ message: 'Failed to fetch users' });
        }
    }

    static async createUser(req, res) {
        try {
            const {
                username,
                password,
                role,
                first_name,
                last_name,
                email,
                phone_number,
                is_active
            } = req.body;

            if (!username || !password || !role) {
                return res.status(400).json({
                    message: 'Username, password, and role are required'
                });
            }

            const exists = await User.usernameExists(username);
            if (exists) {
                return res.status(400).json({
                    message: 'Username already exists'
                });
            }

            const newUser = await User.create({
                username,
                password,
                role,
                first_name,
                last_name,
                email,
                phone_number,
                is_active
            });
            res.status(201).json(newUser);
        } catch (error) {
            console.error('Create user error:', error);
            res.status(500).json({ message: 'Failed to create user' });
        }
    }

    static async updateUser(req, res) {
        try {
            const { id } = req.params;
            const {
                username,
                role,
                first_name,
                last_name,
                email,
                phone_number,
                is_active
            } = req.body;

            const existingUser = await User.findById(id);
            if (!existingUser) {
                return res.status(404).json({ message: 'User not found' });
            }

            if (username && username !== existingUser.username) {
                const exists = await User.usernameExists(username);
                if (exists) {
                    return res.status(400).json({
                        message: 'Username already exists'
                    });
                }
            }

            const updatedUser = await User.update(id, {
                username,
                role,
                first_name,
                last_name,
                email,
                phone_number,
                is_active
            });

            if (!updatedUser) {
                return res.status(400).json({
                    message: 'No valid fields to update'
                });
            }

            res.json(updatedUser);
        } catch (error) {
            console.error('Update user error:', error);
            res.status(500).json({ message: 'Failed to update user' });
        }
    }

    static async updatePassword(req, res) {
        try {
            const { id } = req.params;
            const { password } = req.body;

            if (!password) {
                return res.status(400).json({
                    message: 'Password is required'
                });
            }

            const existingUser = await User.findById(id);
            if (!existingUser) {
                return res.status(404).json({ message: 'User not found' });
            }

            await User.updatePassword(id, password);

            res.json({ message: 'Password updated successfully' });
        } catch (error) {
            console.error('Update password error:', error);
            res.status(500).json({ message: 'Failed to update password' });
        }
    }

    static async deleteUser(req, res) {
        try {
            const { id } = req.params;

            const existingUser = await User.findById(id);
            if (!existingUser) {
                return res.status(404).json({ message: 'User not found' });
            }

            const deleted = await User.delete(id);

            if (!deleted) {
                return res.status(400).json({ message: 'Failed to delete user' });
            }

            res.json({ message: 'User deleted successfully' });
        } catch (error) {
            console.error('Delete user error:', error);
            res.status(500).json({ message: 'Failed to delete user' });
        }
    }

    static async toggleStatus(req, res) {
        try {
            const { id } = req.params;
            const { is_active } = req.body;

            const existingUser = await User.findById(id);
            if (!existingUser) {
                return res.status(404).json({ message: 'User not found' });
            }

            const updatedUser = await User.update(id, { is_active });
            res.json(updatedUser);
        } catch (error) {
            console.error('Toggle status error:', error);
            res.status(500).json({ message: 'Failed to update status' });
        }
    }

    static async getPendingUsers(req, res) {
        try {
            const users = await User.findPending();
            res.json(users);
        } catch (error) {
            console.error('Get pending users error:', error);
            res.status(500).json({ message: 'Failed to fetch pending users' });
        }
    }
}

module.exports = AdminUserController;