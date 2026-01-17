const Task = require('../models/Task');
const axios = require('axios');
const config = require('../config');

const getTasksByUser = async (userId) => {
    return await Task.find({ userId }).sort({ createdAt: -1 });
};

const createTask = async (taskData) => {
    const task = await Task.create(taskData);

    // Notify user about new task if due date is set
    if (task.dueDate) {
        try {
            await axios.post(`${config.notificationServiceUrl}/api/notifications`, {
                userId: task.userId,
                type: 'task_created',
                message: `New task created: ${task.title}`,
                data: {
                    taskId: task._id,
                    dueDate: task.dueDate
                }
            });
        } catch (error) {
            console.error('Failed to send notification:', error);
        }
    }

    return task;
};

const updateTask = async (taskId, updateData, userId) => {
    const task = await Task.findOneAndUpdate(
        { _id: taskId, userId },
        updateData,
        { new: true, runValidators: true }
    );

    if (!task) {
        throw new Error('Task not found');
    }

    // Notify if task is completed
    if (updateData.status === 'completed') {
        try {
            await axios.post(`${config.notificationServiceUrl}/api/notifications`, {
                userId,
                type: 'task_completed',
                message: `Task completed: ${task.title}`,
                data: {
                    taskId: task._id
                }
            });
        } catch (error) {
            console.error('Failed to send notification:', error);
        }
    }

    return task;
};

const deleteTask = async (taskId, userId) => {
    const task = await Task.findOneAndDelete({ _id: taskId, userId });
    if (!task) {
        throw new Error('Task not found');
    }
    return task;
};

module.exports = {
    getTasksByUser,
    createTask,
    updateTask,
    deleteTask
};