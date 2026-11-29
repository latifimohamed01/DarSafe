const db = require('./db');

const setupDatabase = async () => {
    try {
        await db.exec(`
            CREATE TABLE IF NOT EXISTS visitors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                resident_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                email TEXT,
                expected_date DATETIME,
                qr_token TEXT UNIQUE NOT NULL,
                status TEXT DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (resident_id) REFERENCES users (id)
            )
        `);
        console.log('✅ Visitors table created successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating visitors table:', error);
        process.exit(1);
    }
};

setupDatabase();
