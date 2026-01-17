require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3002,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/task-service',
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
  userServiceUrl: process.env.USER_SERVICE_URL || 'http://localhost:3001',
  notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3003'
};