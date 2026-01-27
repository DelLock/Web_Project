require('dotenv').config();

module.exports = {
    port: process.env.PORT || 3001,
    mongoUri: process.env.MONGODB_URI || 'mongodb://mongodb:27017/user-service',
    jwtSecret: process.env.JWT_SECRET || 'dev_secret_key_here',
    notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3003'
};