const { failure } = require('../utils/apiResponse');
function notFound(req, res) { return failure(res, 404, 'API endpoint not found.', 'NOT_FOUND'); }
module.exports = { notFound };
