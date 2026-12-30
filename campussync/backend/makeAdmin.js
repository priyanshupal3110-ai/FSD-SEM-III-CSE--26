// Use: node makeAdmin.js email@college.edu
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = String(process.argv[2]).trim().toLowerCase();
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' });
  console.log(user ? `${email} is now admin` : 'User not found. Pehle register karo.');
  await mongoose.disconnect();
})();
