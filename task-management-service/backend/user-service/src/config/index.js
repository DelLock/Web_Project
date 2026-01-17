require('dotenv').config();

module.exports = {
    port: process.env.PORT || 3001,
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/user-service',
    jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
    notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3003'
};