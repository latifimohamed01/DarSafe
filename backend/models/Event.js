const db = require('../db');

class Event {
    static async create(userId, title, description, eventDate, startTime, endTime, location) {
        const sql = `
            INSERT INTO scheduled_events (user_id, title, description, event_date, start_time, end_time, location)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const result = await db.run(sql, [userId, title, description || '', eventDate, startTime, endTime, location || '']);
        return this.findById(result.lastID);
    }

    static async findById(id) {
        return await db.get(`
            SELECT e.*, u.username, u.first_name, u.last_name, u.role
            FROM scheduled_events e 
            LEFT JOIN users u ON e.user_id = u.id 
            WHERE e.id = ?
        `, [id]);
    }

    static async findAll() {
        return await db.query(`
            SELECT e.*, u.username, u.first_name, u.last_name, u.role
            FROM scheduled_events e 
            LEFT JOIN users u ON e.user_id = u.id 
            ORDER BY e.created_at DESC
        `);
    }

    static async findByUserId(userId) {
        return await db.query(`
            SELECT * FROM scheduled_events 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        `, [userId]);
    }

    static async updateStatus(id, status) {
        await db.run(`
            UPDATE scheduled_events 
            SET status = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `, [status, id]);
        return this.findById(id);
    }
}

module.exports = Event;
