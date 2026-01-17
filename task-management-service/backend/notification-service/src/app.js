const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const config = require('./config');
const notificationRoutes = require('./routes/notificationRoutes');
const { initSocket } = require('./events/socket');

const app = express();
const server = http.createServer(app);

const io = initSocket(server);
app.set('io', io);

app.use(cors());
app.use(express.json());

mongoose.connect(config.mongoUri)
  .then(() => console.log('MongoDB connected to Notification Service'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/notifications', notificationRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notification-service' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

server.listen(config.port, () => {
  console.log(`Notification Service running on port ${config.port}`);
});

module.exports = app;