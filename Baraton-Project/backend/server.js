require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { initializeFirebaseAdmin } = require('./src/config/firebaseAdmin');

// Initialize Firebase Admin
initializeFirebaseAdmin();

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Root & Test Routes
app.get('/', (req, res) => {
  res.json({ status: 'success', message: 'Baraton Club Management API is running' });
});

app.get('/api/test', (req, res) => {
  res.json({ status: 'success', data: 'API is working' });
});

// Mount API Routes
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/users', require('./src/routes/users.routes'));
app.use('/api/clubs', require('./src/routes/clubs.routes'));
app.use('/api/memberships', require('./src/routes/memberships.routes'));
app.use('/api/attendance', require('./src/routes/attendance.routes'));
app.use('/api/announcements', require('./src/routes/announcements.routes'));
app.use('/api/admin', require('./src/routes/admin.routes'));

// Error handler middleware
app.use(require('./src/middleware/error.middleware'));

// Minimal OpenAPI UI for quick reference
const swaggerUi = require('swagger-ui-express');
const openapi = {
  openapi: '3.0.0',
  info: { title: 'Baraton API', version: '0.1.0' },
  paths: {
    '/api/test': { get: { summary: 'Health check' } },
    '/api/auth/sync': { post: { summary: 'Sync Firebase user' } },
    '/api/users/me': { get: { summary: 'Get current user' } },
    '/api/clubs': { get: { summary: 'List clubs' }, post: { summary: 'Create club' } },
    '/api/announcements': { get: { summary: 'List announcements' }, post: { summary: 'Create announcement' } }
  }
};
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

module.exports = app; // export for testing if needed