const mongoose = require('mongoose');
const busSchema = new mongoose.Schema({
  busNumber: { type: String, required: true, trim: true, uppercase: true, unique: true },
  registrationNumber: { type: String, required: true, trim: true, uppercase: true, unique: true },
  capacity: { type: Number, required: true, min: 1, max: 500, validate: Number.isInteger },
  masterStatus: { type: String, enum: ['AVAILABLE', 'MAINTENANCE', 'INACTIVE'], default: 'AVAILABLE', required: true }
}, { timestamps: true, versionKey: false });
module.exports = mongoose.models.Bus || mongoose.model('Bus', busSchema);
