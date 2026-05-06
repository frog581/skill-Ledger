function errorHandler(error, req, res, next) {
  const status = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  console.error(`[${req.method}] ${req.originalUrl}`, error);

  res.status(status).json({
    error: status === 500 ? 'Internal server error' : error.message,
    ...(isProduction ? {} : { detail: error.message }),
  });
}

module.exports = { errorHandler };
