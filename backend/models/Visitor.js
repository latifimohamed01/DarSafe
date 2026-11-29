const db = require('../db');

class Visitor {
    static async create(visitorData) {
        const {
            resident_id,
            name,
            email,
            expected_date,
            qr_token
        } = visitorData;

        const result = await db.run(
            `INSERT INTO visitors (resident_id, name, email, expected_date, qr_token, status)
             VALUES (?, ?, ?, ?, ?, 'pending')`,
            [resident_id, name, email, expected_date, qr_token]
        );

        return this.findById(result.lastID);
    }

    static async findById(id) {
        return await db.get(
            `SELECT id, resident_id, name, email, expected_date, qr_token, status, created_at
             FROM visitors WHERE id = ?`,
            [id]
        );
    }

    static async findByResident(residentId) {
        return await db.query(
            `SELECT id, resident_id, name, email, expected_date, qr_token, status, created_at
             FROM visitors WHERE resident_id = ? ORDER BY expected_date DESC`,
            [residentId]
        );
    }

    static async findAll() {
        return await db.query(
            `SELECT v.*, u.username as resident_name 
             FROM visitors v
             LEFT JOIN users u ON v.resident_id = u.id
             ORDER BY v.expected_date DESC`
        );
    }

    static async findByToken(qr_token) {
        return await db.get(
            `SELECT v.*, u.username as resident_name 
             FROM visitors v
             JOIN users u ON v.resident_id = u.id
             WHERE v.qr_token = ?`,
            [qr_token]
        );
    }

    static async updateStatus(id, status) {
        await db.run(
            `UPDATE visitors SET status = ? WHERE id = ?`,
            [status, id]
        );
        return this.findById(id);
    }

    static async delete(id) {
        const result = await db.run(
            `DELETE FROM visitors WHERE id = ?`,
            [id]
        );
        return result.changes > 0;
    }
}

module.exports = Visitor;
