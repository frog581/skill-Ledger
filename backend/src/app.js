const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { env } = require('./config/env');
const { connectDatabase } = require('./config/database');
const { startCredentialIndexer } = require('./services/credentialIndexer');
const { errorHandler } = require('./middleware/errorHandler');
const { rateLimiter } = require('./middleware/rateLimiter');
const { securityHeaders } = require('./middleware/securityHeaders');
const healthRoutes = require('./routes/health');
const profileRoutes = require('./routes/profile');
const feedRoutes = require('./routes/feed');

const app = express();

app.disable('x-powered-by');
app.use(securityHeaders);
app.use(rateLimiter());
app.use(cors({
  origin: env.clientOrigins,
  credentials: true,
}));
app.use(express.json({ limit: '250kb' }));

app.use('/health', healthRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/feed', feedRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

app.use(errorHandler);

async function startServices() {
  await connectDatabase();

  if (mongoose.connection.readyState === 1) {
    await startCredentialIndexer();
  } else {
    console.warn('Credential indexer skipped because MongoDB is not connected.');
  }
}

module.exports = { app, startServices };
