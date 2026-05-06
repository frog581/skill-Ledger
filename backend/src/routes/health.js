const express = require('express');
const mongoose = require('mongoose');
const { env } = require('../config/env');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    environment: env.nodeEnv,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    blockchain: env.sepoliaRpcUrl && env.contractAddress ? 'configured' : 'not_configured',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
