const db = require('../db');

class Conversation {
    static normalizeUsers(userA, userB) {
        const a = Number(userA);
        const b = Number(userB);

        if (!a || !b) {
            throw new Error('Both user IDs are required');
        }

        if (a === b) {
            throw new Error('A user cannot create a conversation with themselves');
        }

        return a < b ? [a, b] : [b, a];
    }

    static async findById(id) {
        return await db.get(
            `SELECT *
             FROM conversations
             WHERE id = ?`,
            [id]
        );
    }

    static async findByUsers(userA, userB) {
        const [user1_id, user2_id] = this.normalizeUsers(userA, userB);

        return await db.get(
            `SELECT *
             FROM conversations
             WHERE user1_id = ? AND user2_id = ?`,
            [user1_id, user2_id]
        );
    }

    static async create(userA, userB) {
        const [user1_id, user2_id] = this.normalizeUsers(userA, userB);

        const result = await db.run(
            `INSERT INTO conversations (user1_id, user2_id, created_at, updated_at)
             VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [user1_id, user2_id]
        );

        return await this.findById(result.lastID);
    }

    static async findOrCreate(userA, userB) {
        const existingConversation = await this.findByUsers(userA, userB);

        if (existingConversation) {
            return existingConversation;
        }

        return await this.create(userA, userB);
    }

    static async touch(conversationId) {
        await db.run(
            `UPDATE conversations
             SET updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [conversationId]
        );

        return true;
    }

    static async findAllForUser(userId) {
        return await db.query(
            `
            SELECT
                c.id,
                c.user1_id,
                c.user2_id,
                c.created_at,
                c.updated_at,

                CASE
                    WHEN c.user1_id = ? THEN c.user2_id
                    ELSE c.user1_id
                END AS other_user_id,

                u.username AS other_username,
                u.first_name AS other_first_name,
                u.last_name AS other_last_name,
                u.email AS other_email,
                u.phone_number AS other_phone_number,
                u.role AS other_role,

                (
                    SELECT m.message
                    FROM messages m
                    WHERE m.conversation_id = c.id
                    ORDER BY m.created_at DESC, m.id DESC
                    LIMIT 1
                ) AS last_message,

                (
                    SELECT m.created_at
                    FROM messages m
                    WHERE m.conversation_id = c.id
                    ORDER BY m.created_at DESC, m.id DESC
                    LIMIT 1
                ) AS last_message_time,

                (
                    SELECT COUNT(*)
                    FROM messages m
                    WHERE m.conversation_id = c.id
                      AND m.sender_id != ?
                      AND m.is_read = 0
                ) AS unread_count

            FROM conversations c
            JOIN users u
                ON u.id = CASE
                    WHEN c.user1_id = ? THEN c.user2_id
                    ELSE c.user1_id
                END
            WHERE c.user1_id = ? OR c.user2_id = ?
            ORDER BY c.updated_at DESC
            `,
            [userId, userId, userId, userId, userId]
        );
    }
}

module.exports = Conversation;