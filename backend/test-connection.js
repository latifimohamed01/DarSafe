require('dotenv').config();
const db = require('./db');

async function testConnection() {
    try {
        console.log('Testing database connection...');
        console.log('DB_PATH from .env:', process.env.DB_PATH);

        // Try a simple query
        const tables = await db.query("SELECT name FROM sqlite_master WHERE type='table'");
        console.log('Tables found:', tables);

        if (tables.length > 0) {
            // Try to query users table
            const users = await db.query("SELECT * FROM users LIMIT 5");
            console.log('Users found:', users);
        }

    } catch (error) {
        console.error('Test failed:', error);
    } finally {
        await db.close();
    }
}

testConnection();