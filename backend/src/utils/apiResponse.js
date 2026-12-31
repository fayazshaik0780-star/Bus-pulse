function success(res, data, message = 'Request completed successfully', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

function failure(res, status, message, code) {
  const body = { success: false, error: { message } };
  if (code) body.error.code = code;
  return res.status(status).json(body);
}

module.exports = { success, failure };
