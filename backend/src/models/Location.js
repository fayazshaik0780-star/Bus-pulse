const mongoose = require('mongoose');
const locationSchema = new mongoose.Schema({
  tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  accuracy: { type: Number, min: 0 },
  recordedAt: { type: Date, required: true, index: true },
  receivedAt: { type: Date, default: Date.now, required: true },
  serverSequence: { type: Number, required: true }
}, { timestamps: false, versionKey: false });
locationSchema.index({ tripId: 1, serverSequence: -1 }, { unique: true });
module.exports = mongoose.models.Location || mongoose.model('Location', locationSchema);
