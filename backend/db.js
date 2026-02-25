const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
require('dotenv').config(); // Load environment variables

// Database connection function
let db;

const initializeDb = async () => {
    try {
        // Use DB_PATH from .env - this will be ./BBL
        const dbPath = process.env.DB_PATH || './BBL'; // Fallback to ./BBL
        const fullPath = path.isAbsolute(dbPath) ? dbPath : path.join(__dirname, dbPath);

        console.log('📁 Connecting to database at:', fullPath);

        db = await open({
            filename: fullPath,
            driver: sqlite3.Database
        });

        // Enable foreign keys
        await db.exec('PRAGMA foreign_keys = ON');
        await db.exec('PRAGMA busy_timeout = 30000');
        await db.exec('PRAGMA journal_mode = WAL');
        await db.exec('PRAGMA synchronous = NORMAL');
        await db.exec('PRAGMA cache_size = -64000');
        await db.exec('PRAGMA temp_store = MEMORY');
        await db.exec('PRAGMA mmap_size = 30000000000');

        console.log('✅ Connected to SQLite database at:', fullPath);

        // Verify the users table exists
        const tables = await db.all("SELECT name FROM sqlite_master WHERE type='table'");
        console.log('📊 Tables in database:', tables.map(t => t.name).join(', ') || 'none');

        if (tables.some(t => t.name === 'users')) {
            const userCount = await db.get("SELECT COUNT(*) as count FROM users");
            console.log(`👥 Users table has ${userCount.count} records`);
        } else {
            console.log('⚠️  Users table not found - you may need to create it');
        }

    } catch (error) {
        console.error('❌ Error connecting to SQLite database:', error.message);
        console.error('   Attempted path:', process.env.DB_PATH || './BBL');
        throw error;
    }
};

// Initialize connection
initializeDb().catch(console.error);

// Wrapper functions
const query = async (sql, params = []) => {
    try {
        if (!db) {
            await initializeDb();
        }
        return await db.all(sql, params);
    } catch (error) {
        console.error('❌ Database query error:', error.message);
        console.error('   SQL:', sql);
        console.error('   Params:', params);
        throw error;
    }
};

const get = async (sql, params = []) => {
    try {
        if (!db) {
            await initializeDb();
        }
        return await db.get(sql, params);
    } catch (error) {
        console.error('❌ Database get error:', error.message);
        console.error('   SQL:', sql);
        console.error('   Params:', params);
        throw error;
    }
};

const run = async (sql, params = []) => {
    try {
        if (!db) {
            await initializeDb();
        }
        const result = await db.run(sql, params);
        return result;
    } catch (error) {
        console.error('❌ Database run error:', error.message);
        console.error('   SQL:', sql);
        console.error('   Params:', params);
        throw error;
    }
};

const exec = async (sql) => {
    try {
        if (!db) {
            await initializeDb();
        }
        return await db.exec(sql);
    } catch (error) {
        console.error('❌ Database exec error:', error.message);
        console.error('   SQL:', sql);
        throw error;
    }
};

// Connection pool object
const pool = {
    query,
    get,
    run,
    exec,
    close: async () => {
        if (db) {
            await db.close();
            console.log('🔒 SQLite database connection closed');
        }
    },
    isConnected: () => {
        return !!db && db.open;
    }
};

// Handle application shutdown
process.on('SIGINT', async () => {
    await pool.close();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await pool.close();
    process.exit(0);
});

module.exports = pool;