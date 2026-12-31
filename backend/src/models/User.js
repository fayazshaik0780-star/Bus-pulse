const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['ADMIN', 'DRIVER', 'PASSENGER'], required: true },
  phone: { type: String, trim: true, maxlength: 30 },
  region: { type: String, trim: true, maxlength: 100 },
  isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true, versionKey: false });

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return { id: this.id, name: this.name, email: this.email, role: this.role, region: this.region, isActive: this.isActive };
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
