const db = require('../db');

class Incident {
    static async create(userId, title, description, category, priority) {
        const sql = `
            INSERT INTO incidents (user_id, title, description, category, priority)
            VALUES (?, ?, ?, ?, ?)
        `;
        const result = await db.run(sql, [userId, title, description, category, priority || 'Medium']);
        return this.findById(result.lastID);
    }

    static async findById(id) {
        return await db.get(`
            SELECT i.*, u.username, u.first_name, u.last_name 
            FROM incidents i 
            LEFT JOIN users u ON i.user_id = u.id 
            WHERE i.id = ?
        `, [id]);
    }

    static async findAll() {
        return await db.query(`
            SELECT i.*, u.username, u.first_name, u.last_name 
            FROM incidents i 
            LEFT JOIN users u ON i.user_id = u.id 
            ORDER BY i.created_at DESC
        `);
    }

    static async findByUserId(userId) {
        return await db.query(`
            SELECT * FROM incidents 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        `, [userId]);
    }

    static async updateStatus(id, status) {
        await db.run(`
            UPDATE incidents 
            SET status = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `, [status, id]);
        return this.findById(id);
    }
}

module.exports = Incident;
