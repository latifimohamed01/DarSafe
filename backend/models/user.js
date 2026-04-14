const db = require('../db');
const bcrypt = require('bcryptjs');

class User {
    static async create(userData) {
        const {
            username,
            password,
            role = 'resident',
            first_name = '',
            last_name = '',
            email = '',
            phone_number = '',
            is_active = 0
        } = userData;

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const result = await db.run(
            `INSERT INTO users (
                username, password, role, first_name, last_name, email, phone_number, is_active, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            [username, hashedPassword, role, first_name, last_name, email, phone_number, is_active]
        );

        return this.findById(result.lastID);
    }

    static async findByUsername(username) {
        return await db.get(
            'SELECT id, username, role FROM users WHERE username = ?',
            [username]
        );
    }

    static async findById(id) {
        return await db.get(
            `SELECT id, username, role, first_name, last_name, email, phone_number, is_active, created_at
             FROM users WHERE id = ?`,
            [id]
        );
    }

    static async findByUsernameWithPassword(username) {
        return await db.get(
            'SELECT id, username, password, role, is_active FROM users WHERE username = ?',
            [username]
        );
    }

    static async comparePassword(candidatePassword, hashedPassword) {
        return await bcrypt.compare(candidatePassword, hashedPassword);
    }

    static async update(id, updates) {
        const allowedUpdates = [
            'username', 'role', 'first_name', 'last_name',
            'email', 'phone_number', 'is_active'
        ];
        const updateFields = [];
        const values = [];

        Object.keys(updates).forEach((key) => {
            if (
                allowedUpdates.includes(key) &&
                updates[key] !== undefined
            ) {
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

    static async updatePassword(id, newPassword) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await db.run(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, id]
        );

        return true;
    }

    static async delete(id) {
        const result = await db.run(
            'DELETE FROM users WHERE id = ?',
            [id]
        );
        return result.changes > 0;
    }

    static async findAll() {
        return await db.query(
            `SELECT id, username, role, first_name, last_name, email, phone_number, is_active, created_at
             FROM users ORDER BY created_at DESC`
        );
    }

    static async findByRole(role) {
        return await db.query(
            'SELECT id, username, role FROM users WHERE role = ? ORDER BY id',
            [role]
        );
    }

    static async findPending() {
        return await db.query(
            `SELECT id, username, role, first_name, last_name, email, phone_number, is_active, created_at
             FROM users WHERE is_active = 0 ORDER BY created_at DESC`
        );
    }

    static async usernameExists(username) {
        const user = await db.get(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );
        return !!user;
    }
}

module.exports = User;