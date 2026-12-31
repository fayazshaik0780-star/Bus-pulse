const mongoose = require('mongoose');
const stopSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 }
}, { timestamps: true, versionKey: false });
module.exports = mongoose.models.Stop || mongoose.model('Stop', stopSchema);
