const mongoose = require('mongoose');
const routeSchema = new mongoose.Schema({
  code: { type: String, required: true, trim: true, uppercase: true, unique: true },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  stopIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Stop', required: true }],
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', required: true }
}, { timestamps: true, versionKey: false });
routeSchema.path('stopIds').validate((value) => value.length >= 2 && new Set(value.map(String)).size === value.length, 'A route requires at least two different ordered stops.');
module.exports = mongoose.models.Route || mongoose.model('Route', routeSchema);
