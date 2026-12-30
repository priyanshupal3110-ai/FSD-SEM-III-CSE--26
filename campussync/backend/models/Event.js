const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  category: { type: String, enum: ['Tech', 'Cultural', 'Sports', 'Workshop'], required: true },
  maxSeats: { type: Number, default: 100, min: 1 }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
