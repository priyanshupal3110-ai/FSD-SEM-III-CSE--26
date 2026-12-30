const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'] },
  age: { type: Number, required: true, min: 18, validate: Number.isSafeInteger },
  course: { type: String, required: true, trim: true },
  enrollmentDate: { type: Date, default: Date.now, required: true }
}, { versionKey: false });

module.exports = mongoose.model('Student', studentSchema);
