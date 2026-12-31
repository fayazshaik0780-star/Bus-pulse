const { parse } = require('./fleet.validator');
function validateTrip(body, partial = false) { return parse('trips', body, partial); }
module.exports = { validateTrip };
