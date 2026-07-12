function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const payload = { success: false, message: err.message || "Internal Server Error" };
  if (err.errors) {
    payload.errors = err.errors;
  }
  if (statusCode >= 500) {
    console.error(err);
  }
  res.status(statusCode).json(payload);
}

module.exports = errorHandler;
