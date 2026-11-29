const db = require('../db');

exports.createSharedArea = async (req, res) => {
    try {
        const { name, description, opening_time, closing_time } = req.body;

        if (!name || !opening_time || !closing_time) {
            return res.status(400).json({ message: 'Missing fields' });
        }

        const result = await db.run(`
            INSERT INTO shared_areas (name, description, opening_time, closing_time)
            VALUES (?, ?, ?, ?)
        `, [name, description || '', opening_time, closing_time]);

        const sharedAreaId = result.lastID;

        // Save images
        if (req.files && req.files.length > 0) {
            for (const file of req.files) {
                const imageUrl = `/uploads/shared-areas/${file.filename}`;

                await db.run(`
                    INSERT INTO shared_area_images (shared_area_id, image_url)
                    VALUES (?, ?)
                `, [sharedAreaId, imageUrl]);
            }
        }

        res.json({ message: 'Shared area created with images' });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getAllSharedAreas = async (req, res) => {
    try {
        // 1. Get all IDs first (using db.get workaround)
        const result = await db.get(`
            SELECT GROUP_CONCAT(id) as ids FROM shared_areas
        `);

        let areas = [];

        if (!result || !result.ids) {
            return res.json([]);
        }

        const ids = result.ids.split(',');

        // 2. Fetch each area one by one
        for (const id of ids) {
            const area = await db.get(`
                SELECT * FROM shared_areas WHERE id = ?
            `, [id]);

            if (!area) continue;

            // 3. Get images for each area
            const imagesResult = await db.get(`
                SELECT GROUP_CONCAT(image_url) as images
                FROM shared_area_images
                WHERE shared_area_id = ?
            `, [id]);

            area.images = imagesResult?.images
                ? imagesResult.images.split(',')
                : [];

            areas.push(area);
        }

        res.json(areas);

    } catch (err) {
        res.status(500).json({
            error: err.message,
            stack: err.stack
        });
    }
};

exports.updateSharedArea = async (req, res) => {
    const { id } = req.params;
    const { name, description, opening_time, closing_time } = req.body;

    await db.run(`
        UPDATE shared_areas
        SET name=?, description=?, opening_time=?, closing_time=?
        WHERE id=?
    `, [name, description, opening_time, closing_time, id]);

    res.json({ message: 'Updated successfully' });
};

exports.deleteSharedArea = async (req, res) => {
    const { id } = req.params;

    await db.run(`DELETE FROM shared_areas WHERE id=?`, [id]);

    res.json({ message: 'Deleted successfully' });
};
