const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

const { requireLogin, requireRole } = require('../middleware/auth');

const router = express.Router();

// Saare events fetch karo (optional category filter ke saath)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Naya event create karo (Admin)
router.post('/', requireLogin, requireRole('admin'), async (req, res) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Event mein register karo (Student)
router.post('/:id/join', requireLogin, requireRole('student'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    // studentId token se aata hai, browser se nahi
    const registration = await Registration.create({
      studentId: req.user.id,
      eventId: event._id
    });

    // Seat limit: save ke baad count karo, limit cross hui toh hata do
    const count = await Registration.countDocuments({ eventId: event._id });
    if (count > event.maxSeats) {
      await Registration.deleteOne({ _id: registration._id });
      return res.status(400).json({ error: 'Event full hai' });
    }

    res.status(201).json({ message: 'Registered successfully', registration });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Already registered' });
    res.status(500).json({ error: 'Registration failed, try again' });
  }
});

// Kisi event ke saare participants dekho (Admin)
router.get('/:id/participants', requireLogin, requireRole('admin'), async (req, res) => {
  try {
    const list = await Registration.find({ eventId: req.params.id })
      .populate('studentId', 'name rollNo email');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
