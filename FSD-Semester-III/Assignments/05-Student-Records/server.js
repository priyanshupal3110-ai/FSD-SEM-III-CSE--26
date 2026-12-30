const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const connect = require('./db');
const studentRoutes = require('./studentRoutes');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use('/students', studentRoutes);
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Express 5 forwards rejected async handlers here.
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(400).json({ error: 'Email already registered' });
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'Invalid request body' });
  res.status(500).json({ error: 'Unable to process request' });
});

if (require.main === module) {
  const env = path.join(__dirname, '.env');
  if (fs.existsSync(env)) process.loadEnvFile(env);
  const port = Number(process.env.PORT || 5000);
  connect(process.env.MONGODB_URI).then(() => {
    app.listen(port, '127.0.0.1', () => console.log('Listening at http://127.0.0.1:' + port + '/students'));
  }).catch(() => {
    console.error('MongoDB startup failed. Check MONGODB_URI, database access and indexes.');
    process.exit(1);
  });
}
module.exports = app;
