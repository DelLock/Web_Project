const Task = require('../models/Task');
const axios = require('axios');
const config = require('../config');

const getTasksByUser = async (userId) => {
    return await Task.find({ userId }).sort({ createdAt: -1 });
};

const createTask = async (taskData) => {
    console.log('Creating task with data:', taskData);
    
    // Валидация обязательных полей
    if (!taskData.title || taskData.title.trim() === '') {
        throw new Error('Title is required');
    }
    
    // Очистка данных
    const task = new Task({
        title: taskData.title.trim(),
        description: taskData.description ? taskData.description.trim() : '',
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        dueDate: taskData.dueDate || null,
        userId: taskData.userId
    });
    
    const savedTask = await task.save();
    console.log('Task created successfully:', savedTask);

    // Notify user about new task if due date is set
    if (savedTask.dueDate) {
        try {
            await axios.post(`${config.notificationServiceUrl}/api/notifications`, {
                userId: savedTask.userId,
                type: 'task_created',
                message: `New task created: ${savedTask.title}`,
                data: {
                    taskId: savedTask._id,
                    dueDate: savedTask.dueDate
                }
            });
        } catch (error) {
            console.error('Failed to send notification:', error);
        }
    }

    return savedTask;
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