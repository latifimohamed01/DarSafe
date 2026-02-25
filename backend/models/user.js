const db = require('../db'); // Correct path// Your db.js file
const bcrypt = require('bcryptjs');

class User {
    static async create(userData) {
        const { username, password, role = 'user' } = userData; // Default role is 'user'

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const result = await db.run(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            [username, hashedPassword, role]
        );

        return this.findById(result.lastID);
    }

    static async findByUsername(username) {
        const user = await db.get(
            'SELECT id, username, role FROM users WHERE username = ?',
            [username]
        );
        return user;
    }

    static async findById(id) {
        const user = await db.get(
            'SELECT id, username, role FROM users WHERE id = ?',
            [id]
        );
        return user;
    }

    static async findByUsernameWithPassword(username) {
        const user = await db.get(
            'SELECT id, username, password, role FROM users WHERE username = ?',
            [username]
        );
        return user;
    }

    static async comparePassword(candidatePassword, hashedPassword) {
        return await bcrypt.compare(candidatePassword, hashedPassword);
    }

    // Update user
    static async update(id, updates) {
        const allowedUpdates = ['username', 'role'];
        const updateFields = [];
        const values = [];

        Object.keys(updates).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updateFields.push(`${key} = ?`);
                values.push(updates[key]);
            }
        });

        if (updateFields.length === 0) return null;

        values.push(id);
        const sql = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;

        await db.run(sql, values);
        return this.findById(id);
    }

    // Update password
    static async updatePassword(id, newPassword) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await db.run(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, id]
        );

        return true;
    }

    // Delete user
    static async delete(id) {
        const result = await db.run('DELETE FROM users WHERE id = ?', [id]);
        return result.changes > 0;
    }

    // Get all users (admin only)
    static async findAll() {
        const users = await db.query(
            'SELECT id, username, role FROM users ORDER BY id'
        );
        return users;
    }

    // Get users by role
    static async findByRole(role) {
        const users = await db.query(
            'SELECT id, username, role FROM users WHERE role = ?',
            [role]
        );
        return users;
    }

    // Check if username exists
    static async usernameExists(username) {
        const user = await db.get(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );
        return !!user;
    }
}

module.exports = User;