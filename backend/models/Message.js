const db = require('../db');

class Message {
    static async create({ conversation_id, sender_id, message }) {
        const result = await db.run(
            `INSERT INTO messages (conversation_id, sender_id, message, is_read, created_at)
             VALUES (?, ?, ?, 0, CURRENT_TIMESTAMP)`,
            [conversation_id, sender_id, message]
        );

        return await this.findById(result.lastID);
    }

    static async findById(id) {
        return await db.get(
            `SELECT *
             FROM messages
             WHERE id = ?`,
            [id]
        );
    }

    static async findByConversationId(conversationId) {
        return await db.query(
            `
            SELECT
                m.id,
                m.conversation_id,
                m.sender_id,
                m.message,
                m.is_read,
                m.created_at,
                u.username,
                u.first_name,
                u.last_name
            FROM messages m
            JOIN users u ON u.id = m.sender_id
            WHERE m.conversation_id = ?
            ORDER BY m.created_at ASC, m.id ASC
            `,
            [conversationId]
        );
    }

    static async markAsRead(conversationId, currentUserId) {
        const result = await db.run(
            `
            UPDATE messages
            SET is_read = 1
            WHERE conversation_id = ?
              AND sender_id != ?
              AND is_read = 0
            `,
            [conversationId, currentUserId]
        );

        return result.changes || 0;
    }
}

module.exports = Message;