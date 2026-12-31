const Trip = require('../models/Trip');
const sampleData = require('../services/sampleData');

function registerTripSocket(io) {
  io.on('connection', (socket) => {
    socket.on('tracking:join', async (payload = {}, acknowledge = () => {}) => {
      try {
        const tripId = payload.tripId;
        if (typeof tripId !== 'string' || !/^[a-f\d]{24}$/i.test(tripId)) return acknowledge({ success: false, message: 'Invalid trip identifier.' });
        const exists = socket.data.sampleMode ? sampleData.getById('trips', tripId) : await Trip.exists({ _id: tripId });
        if (!exists) return acknowledge({ success: false, message: 'Trip not found.' });
        await socket.join(`trip:${tripId}`);
        return acknowledge({ success: true });
      } catch (error) { return acknowledge({ success: false, message: 'Unable to join trip tracking.' }); }
    });
    socket.on('tracking:leave', async (payload = {}, acknowledge = () => {}) => {
      if (typeof payload.tripId === 'string') await socket.leave(`trip:${payload.tripId}`);
      acknowledge({ success: true });
    });
  });
}

module.exports = { registerTripSocket };
