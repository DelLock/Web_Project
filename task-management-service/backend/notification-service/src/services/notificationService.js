const Notification = require('../models/Notification');
const emailService = require('./emailService');
const { getIo } = require('../events/socket'); // Исправленный импорт

const createNotification = async (notificationData) => {
  const notification = await Notification.create(notificationData);
  
  const io = getIo();
  io.to(`user_${notificationData.userId}`).emit('new_notification', notification);
  
  if (['task_created', 'task_completed', 'deadline_approaching'].includes(notificationData.type)) {
    try {
      const userEmail = 'user@example.com';
      await emailService.sendEmail(
        userEmail,
        `Task Management: ${notificationData.message}`,
        `<h2>New Notification</h2><p>${notificationData.message}</p>`
      );
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  }
  
  return notification;
};

const getNotificationsByUser = async (userId) => {
  return await Notification.find({ userId }).sort({ createdAt: -1 }).limit(20);
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { read: true },
    { new: true }
  );
  
  if (!notification) {
    throw new Error('Notification not found');
  }
  
  return notification;
};

module.exports = {
  createNotification,
  getNotificationsByUser,
  markAsRead
};