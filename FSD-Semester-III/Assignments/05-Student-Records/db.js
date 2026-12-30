const mongoose = require('mongoose');
const Student = require('./Student');

module.exports = async function connect(uri) {
  if (!uri) throw new Error('Set MONGODB_URI in .env');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Student.init(); // Wait for the unique email index before serving writes.
};
