const mongoose = require('mongoose');
const driverSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  phone: { type: String, required: true, trim: true, match: /^\+?[\d\s-]{10,15}$/ },
  employeeCode: { type: String, required: true, trim: true, uppercase: true, unique: true },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', required: true }
}, { timestamps: true, versionKey: false });
module.exports = mongoose.models.DriverProfile || mongoose.model('DriverProfile', driverSchema);
