require('dotenv').config();
const express = require('express');
const db = require('./db');
const path = require('path');
const fs = require('fs');

const app = express();
// Add CORS middleware
const cors = require('cors');
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', process.env.CLIENT_URL || 'http://localhost:3000');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Import routes dynamically
const routesPath = path.join(__dirname, 'routes');
if (fs.existsSync(routesPath)) {
    fs.readdirSync(routesPath).forEach(file => {
        if (file.endsWith('.js')) {
            const routeName = file.replace('.js', '');
            try {
                const route = require(`./routes/${file}`);
                app.use(`/api/${routeName}`, route);
                console.log(`✅ Route loaded: /api/${routeName}`);
            } catch (error) {
                console.error(`❌ Error loading route ${file}:`, error.message);
            }
        }
    });
}

// Basic route for testing
app.get('/', (req, res) => {
    res.json({
        message: 'BBL API Server',
        status: 'running',
        timestamp: new Date().toISOString()
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        database: 'connected',
        timestamp: new Date().toISOString()
    });
});

// 404 handler - FIXED: removed the '*' pattern
app.use((req, res) => {
    res.status(404).json({
        error: 'Route not found',
        path: req.originalUrl
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Database initialization
const initializeDatabase = async () => {
    try {
        // Check if users table exists and create default admin if needed
        const users = await db.query('SELECT COUNT(*) as count FROM users');

        if (users[0].count === 0) {
            console.log('No users found, creating default admin user...');

            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            await db.run(
                'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
                ['admin', hashedPassword, 'admin']
            );

            console.log('✅ Default admin user created (username: admin, password: admin123)');
        }

        console.log('✅ Database initialized successfully');
    } catch (error) {
        console.error('❌ Database initialization error:', error);
        throw error;
    }
};

// Start server
const startServer = async () => {
    try {
        await initializeDatabase();

        const server = app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
        });

        // Graceful shutdown
        const gracefulShutdown = async () => {
            console.log('\n👋 Received shutdown signal');

            server.close(async () => {
                console.log('📡 HTTP server closed');
                if (db && typeof db.close === 'function') {
                    await db.close();
                }
                console.log('👋 Graceful shutdown completed');
                process.exit(0);
            });

            setTimeout(() => {
                console.error('⚠️ Could not close connections in time, forcefully shutting down');
                process.exit(1);
            }, 10000);
        };

        process.on('SIGTERM', gracefulShutdown);
        process.on('SIGINT', gracefulShutdown);

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();