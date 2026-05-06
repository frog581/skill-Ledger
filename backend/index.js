const { app, startServices } = require('./src/app');
const { env } = require('./src/config/env');

const server = app.listen(env.port, async () => {
  console.log(`Backend API running on port ${env.port}`);
  await startServices();
});

const shutdown = () => {
  console.log('Shutting down backend API...');
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
