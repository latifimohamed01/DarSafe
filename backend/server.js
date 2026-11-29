require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const db = require('./db');
const bcrypt = require('bcryptjs');

// Routes
const adminUsersRoutes = require('./routes/adminUsers');
const authRoutes = require('./routes/authRoutes');
const messageRoutes = require('./routes/messageRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const eventRoutes = require('./routes/eventRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const sharedAreaRoutes = require('./routes/sharedAreaRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const visitorRoutes = require('./routes/visitorRoutes');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

//
// Middleware
//
app.use(cors({
    origin: true, // Echo origin to allow Flutter web dynamic ports
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Optional: make db globally accessible like your MariaDB example
global.db = db;

//
// Basic routes
//
app.get('/', (req, res) => {
    res.json({
        message: 'BBL API Server',
        status: 'running',
        timestamp: new Date().toISOString()
    });
});

app.get('/health', async (req, res) => {
    try {
        await db.get('SELECT 1 as ok');
        res.json({
            status: 'healthy',
            database: 'connected',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            status: 'unhealthy',
            database: 'disconnected',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

//
// Start server
//
(async () => {
    try {
        // Wait until SQLite is ready
        let connected = false;
        while (!connected) {
            try {
                await db.get('SELECT 1 as ok');
                connected = true;
                console.log('✅ SQLite database is ready');
            } catch (err) {
                console.log('⏳ Waiting for SQLite database to be ready...');
                await new Promise(res => setTimeout(res, 1000));
            }
        }

        // Make sure users table exists with all required columns
        await db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT NOT NULL,
                first_name TEXT DEFAULT '',
                last_name TEXT DEFAULT '',
                email TEXT DEFAULT '',
                phone_number TEXT DEFAULT '',
                is_active INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Migration logic: Add missing columns if table already existed with old schema
        const tableInfo = await db.query("PRAGMA table_info(users)");
        const existingColumns = tableInfo.map(c => c.name);
        
        const expectedColumns = [
            { name: 'first_name', type: 'TEXT DEFAULT \'\'' },
            { name: 'last_name', type: 'TEXT DEFAULT \'\'' },
            { name: 'email', type: 'TEXT DEFAULT \'\'' },
            { name: 'phone_number', type: 'TEXT DEFAULT \'\'' },
            { name: 'is_active', type: 'INTEGER DEFAULT 0' },
            { name: 'created_at', type: 'DATETIME DEFAULT CURRENT_TIMESTAMP' }
        ];

        for (const col of expectedColumns) {
            if (!existingColumns.includes(col.name)) {
                console.log(`🔧 Adding missing column "${col.name}" to users table...`);
                await db.exec(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`);
            }
        }

        console.log('✅ users table schema verified');

        // Create default admin if there are no users
        const result = await db.get('SELECT COUNT(*) as count FROM users');

        if (result.count === 0) {
            console.log('⚠️ No users found, creating default admin user...');

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            await db.run(
                'INSERT INTO users (username, password, role, is_active) VALUES (?, ?, ?, ?)',
                ['admin', hashedPassword, 'admin', 1]
            );

            console.log('✅ Default admin created');
            console.log('   username: admin');
            console.log('   password: admin123');
        }

        //
        // Register routes
        //
        app.use('/api/auth', authRoutes);
        app.use('/api/adminUsers', adminUsersRoutes);
        app.use('/api/messages', messageRoutes);
        app.use('/api/incidents', incidentRoutes);
        app.use('/api/events', eventRoutes);
        app.use('/api/dashboard', dashboardRoutes);
        app.use('/api/bookings', bookingRoutes);
        app.use('/api/shared-areas', sharedAreaRoutes);
        app.use('/api/notifications', notificationRoutes);
        app.use('/api/visitors', visitorRoutes);

        //
        // 404 handler
        //
        app.use((req, res) => {
            res.status(404).json({
                error: 'Route not found',
                path: req.originalUrl
            });
        });

        //
        // Error handler
        //
        app.use((err, req, res, next) => {
            console.error('❌ Server error:', err.stack);
            res.status(err.status || 500).json({
                error: err.message || 'Internal server error',
                ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
            });
        });

        //
        // Start Express
        //
        const server = app.listen(PORT, () => {
            console.log(`✅ Express backend running at http://localhost:${PORT}`);
            console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 Client URL: ${CLIENT_URL}`);
        });

        //
        // Graceful shutdown
        //
        const gracefulShutdown = async (signal) => {
            console.log(`\n👋 Received ${signal}, shutting down gracefully...`);

            server.close(async () => {
                try {
                    console.log('📡 HTTP server closed');

                    if (db && typeof db.close === 'function') {
                        await db.close();
                    }

                    console.log('🔒 SQLite database connection closed');
                    console.log('✅ Graceful shutdown completed');
                    process.exit(0);
                } catch (error) {
                    console.error('❌ Error during shutdown:', error.message);
                    process.exit(1);
                }
            });

            setTimeout(() => {
                console.error('⚠️ Shutdown timeout reached, forcing exit');
                process.exit(1);
            }, 10000);
        };

        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

    } catch (err) {
        console.error('❌ Failed to start SQLite or Express:', err);
        process.exit(1);
    }
})();