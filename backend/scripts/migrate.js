const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const migrate = async () => {
    try {
        const dbPath = process.env.DB_PATH || './BBL';
        const fullPath = path.isAbsolute(dbPath) ? dbPath : path.join(__dirname, '../', dbPath);

        console.log('🚀 Starting migration on:', fullPath);

        const db = await open({
            filename: fullPath,
            driver: sqlite3.Database
        });

        // Add columns if they don't exist
        const columnsToAdd = [
            { name: 'first_name', type: 'TEXT' },
            { name: 'last_name', type: 'TEXT' },
            { name: 'email', type: 'TEXT' },
            { name: 'phone_number', type: 'TEXT' },
            { name: 'is_active', type: 'BOOLEAN DEFAULT 1' },
            { name: 'created_at', type: 'DATETIME' }
        ];

        const existingColumns = await db.all("PRAGMA table_info(users)");
        const existingNames = existingColumns.map(c => c.name);

        for (const col of columnsToAdd) {
            if (!existingNames.includes(col.name)) {
                console.log(`Adding column: ${col.name}`);
                await db.exec(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`);
            } else {
                console.log(`Column ${col.name} already exists.`);
            }
        }

        console.log('✅ Migration completed successfully!');
        await db.close();
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    }
};

migrate();
