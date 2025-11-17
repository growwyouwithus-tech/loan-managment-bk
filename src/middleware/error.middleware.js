export function notFound(req, res, next) {
  res.status(404)
  res.json({
    message: 'Route not found',
    path: req.originalUrl,
  })
}

export function errorHandler(err, req, res, next) {
  console.error(err)
  const status = err.statusCode || 500
  res.status(status).json({
    message: err.message || 'Internal Server Error',
  })
}


