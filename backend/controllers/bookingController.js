const db = require('../db');

/* =========================================================
   CREATE BOOKING
========================================================= */
exports.createBooking = async (req, res) => {
    try {
        const { shared_area_id, start_time, end_time } = req.body;

        const diff =
            (new Date(end_time) - new Date(start_time)) / (1000 * 60 * 60);

        if (diff > 2) {
            return res.status(400).json({
                message: 'Max booking duration is 2 hours'
            });
        }

        const area = await db.get(
            `SELECT * FROM shared_areas WHERE id = ?`,
            [shared_area_id]
        );

        if (!area) {
            return res.status(404).json({
                message: 'Shared area not found'
            });
        }

        const conflict = await db.get(
            `
                SELECT * FROM bookings
                WHERE shared_area_id = ?
                  AND start_time < ?
                  AND end_time > ?
            `,
            [shared_area_id, end_time, start_time]
        );

        if (conflict) {
            return res.status(400).json({
                message: 'Time slot already booked'
            });
        }

        await db.run(
            `
                INSERT INTO bookings (user_id, shared_area_id, start_time, end_time)
                VALUES (?, ?, ?, ?)
            `,
            [req.user.id, shared_area_id, start_time, end_time]
        );

        res.json({ message: 'Booking successful' });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/* =========================================================
   GET MY BOOKINGS
========================================================= */
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await db.query(
            `
                SELECT
                    b.id,
                    b.start_time,
                    b.end_time,
                    b.created_at,
                    s.name AS shared_area_name
                FROM bookings b
                         JOIN shared_areas s ON b.shared_area_id = s.id
                WHERE b.user_id = ?
                ORDER BY b.start_time DESC
            `,
            [req.user.id]
        );

        res.json(bookings);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/* =========================================================
   GET ALL BOOKINGS (ADMIN)
========================================================= */
exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await db.query(
            `
                SELECT
                    b.id,
                    b.start_time,
                    b.end_time,
                    b.created_at,
                    u.username,
                    s.name AS shared_area_name
                FROM bookings b
                         JOIN users u ON b.user_id = u.id
                         JOIN shared_areas s ON b.shared_area_id = s.id
                ORDER BY b.start_time DESC
            `
        );

        res.json(bookings);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/* =========================================================
   GET AVAILABLE AREAS
========================================================= */
exports.getAvailableAreas = async (req, res) => {
    try {
        const { start_time, end_time } = req.query;

        if (!start_time || !end_time) {
            return res.status(400).json({
                message: 'start_time and end_time are required'
            });
        }

        const areas = await db.query(
            `
                SELECT * FROM shared_areas sa
                WHERE sa.id NOT IN (
                    SELECT shared_area_id FROM bookings
                    WHERE start_time < ? AND end_time > ?
                )
            `,
            [end_time, start_time]
        );

        res.json(areas);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
