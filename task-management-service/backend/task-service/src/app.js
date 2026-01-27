const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const config = require('./config');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(cors({
  origin: ['http://localhost:8080', 'http://frontend:8080'],
  credentials: true
}));
app.use(express.json());

mongoose.connect(config.mongoUri)
  .then(() => console.log('MongoDB connected to Task Service'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/tasks', taskRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'task-service' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`Task Service running on port ${config.port}`);
});

module.exports = app;