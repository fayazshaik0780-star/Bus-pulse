const { failure } = require('../utils/apiResponse');

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') return failure(res, 422, Object.values(error.errors).map((item) => item.message).join('; '), 'VALIDATION_ERROR');
  if (error.name === 'CastError') return failure(res, 400, 'Invalid resource identifier.', 'INVALID_ID');
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) return failure(res, 400, 'Request body contains invalid JSON.', 'INVALID_JSON');
  if (error.message === 'Origin is not allowed.') return failure(res, 403, error.message, 'ORIGIN_FORBIDDEN');
  if (error.code === 11000) return failure(res, 409, 'A record with this value already exists.', 'DUPLICATE');
  return failure(res, error.status || 500, error.status ? error.message : 'An unexpected server error occurred.', error.codeName || 'INTERNAL_ERROR');
}

module.exports = { errorHandler };
