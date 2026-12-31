const Trip = require('../models/Trip');
const Location = require('../models/Location');

let socketServer = null;
function setSocketServer(io) { socketServer = io; }

async function recordLocation(tripId, input) {
  const trip = await Trip.findOneAndUpdate({ _id: tripId, status: 'ACTIVE' }, { $inc: { locationSequence: 1 } }, { new: true }).select('+locationSequence');
  if (!trip) { const error = new Error('Location updates are accepted only for active trips.'); error.status = 409; throw error; }
  const location = await Location.create({ tripId, latitude: input.latitude, longitude: input.longitude, accuracy: input.accuracy, recordedAt: input.recordedAt, receivedAt: new Date(), serverSequence: trip.locationSequence });
  const event = { tripId: String(tripId), latitude: location.latitude, longitude: location.longitude, recordedAt: location.recordedAt.toISOString(), serverSequence: location.serverSequence };
  if (socketServer) socketServer.to(`trip:${tripId}`).emit('bus:location', event);
  return event;
}

module.exports = { setSocketServer, recordLocation };
