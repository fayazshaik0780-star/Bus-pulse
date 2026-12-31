const mongoose = require('mongoose');
const tripSchema = new mongoose.Schema({
  tripNumber: { type: String, required: true, trim: true, uppercase: true, unique: true },
  busId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true, index: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'DriverProfile', required: true, index: true },
  routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true, index: true },
  scheduledAt: { type: Date, required: true, index: true },
  status: { type: String, enum: ['DRAFT', 'SCHEDULED', 'ACTIVE', 'COMPLETED', 'CANCELLED'], default: 'SCHEDULED', required: true, index: true },
  locationSequence: { type: Number, default: 0, select: false },
  actualStartAt: Date,
  actualEndAt: Date
}, { timestamps: true, versionKey: false });
tripSchema.index({ status: 1, scheduledAt: -1 });
module.exports = mongoose.models.Trip || mongoose.model('Trip', tripSchema);
