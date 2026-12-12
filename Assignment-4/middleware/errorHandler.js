function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }

  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((entry) => entry.message);
    return res.status(400).json({ message: messages.join('; ') });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ message: `An account with that ${field} already exists` });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource ID format' });
  }

  console.error('[error]', err);
  const status = err.statusCode || 500;
  return res.status(status).json({
    message: status >= 500 ? 'Internal server error' : err.message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
