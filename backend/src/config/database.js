const mongoose = require('mongoose');
const { env } = require('./env');

async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn('MONGO_URI is not set. API will run without database-backed profile/feed data.');
    return;
  }

  mongoose.connection.on('connected', () => {
    console.log('MongoDB connected.');
  });

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });
}

module.exports = { connectDatabase };
