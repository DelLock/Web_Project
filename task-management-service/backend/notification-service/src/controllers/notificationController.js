const notificationService = require('../services/notificationService');

const createNotification = async (req, res) => {
  try {
    const notificationData = req.body;
    const notification = await notificationService.createNotification(notificationData);
    res.status(201).json(notification);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getNotifications = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }
    const notifications = await notificationService.getNotificationsByUser(userId);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;
    const userId = req.body.userId;
    const notification = await notificationService.markAsRead(notificationId, userId);
    res.json(notification);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createNotification,
  getNotifications,
  markAsRead
};