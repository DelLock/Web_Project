import { createStore } from 'vuex';
import axios from 'axios';
import io from 'socket.io-client';

const API_BASE_URL = process.env.NODE_ENV === 'production'
    ? '/api'
    : 'http://localhost:8080/api';

let socket = null;

export default createStore({
    state: {
        user: null,
        token: localStorage.getItem('token') || null,
        tasks: [],
        notifications: [],
        socketConnected: false
    },
    mutations: {
        SET_USER(state, user) {
            state.user = user;
        },
        SET_TOKEN(state, token) {
            state.token = token;
            localStorage.setItem('token', token);
        },
        CLEAR_AUTH(state) {
            state.user = null;
            state.token = null;
            localStorage.removeItem('token');
        },
        SET_TASKS(state, tasks) {
            state.tasks = tasks;
        },
        ADD_TASK(state, task) {
            state.tasks.unshift(task);
        },
        UPDATE_TASK(state, updatedTask) {
            const index = state.tasks.findIndex(task => task._id === updatedTask._id);
            if (index !== -1) {
                state.tasks.splice(index, 1, updatedTask);
            }
        },
        DELETE_TASK(state, taskId) {
            state.tasks = state.tasks.filter(task => task._id !== taskId);
        },
        SET_NOTIFICATIONS(state, notifications) {
            state.notifications = notifications;
        },
        ADD_NOTIFICATION(state, notification) {
            state.notifications.unshift(notification);
        },
        MARK_NOTIFICATION_READ(state, notificationId) {
            const notification = state.notifications.find(n => n._id === notificationId);
            if (notification) {
                notification.read = true;
            }
        },
        SET_SOCKET_CONNECTED(state, connected) {
            state.socketConnected = connected;
        }
    },
    actions: {
        async login({ commit }, credentials) {
            try {
                const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
                commit('SET_USER', response.data);
                commit('SET_TOKEN', response.data.token);
                return response.data;
            } catch (error) {
                throw error.response?.data?.message || 'Login failed';
            }
        },
        async register({ commit }, userData) {
            try {
                const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
                commit('SET_USER', response.data);
                commit('SET_TOKEN', response.data.token);
                return response.data;
            } catch (error) {
                throw error.response?.data?.message || 'Registration failed';
            }
        },
        async logout({ commit }) {
            commit('CLEAR_AUTH');
            if (socket) {
                socket.disconnect();
            }
        },
        async fetchUserProfile({ commit, state }) {
            try {
                const response = await axios.get(`${API_BASE_URL}/users/profile`, {
                    headers: {
                        Authorization: `Bearer ${state.token}`
                    }
                });
                commit('SET_USER', response.data);
                return response.data;
            } catch (error) {
                commit('CLEAR_AUTH');
                throw error.response?.data?.message || 'Failed to fetch profile';
            }
        },
        async fetchTasks({ commit, state }) {
            try {
                const response = await axios.get(`${API_BASE_URL}/tasks`, {
                    headers: {
                        Authorization: `Bearer ${state.token}`
                    }
                });
                commit('SET_TASKS', response.data);
                return response.data;
            } catch (error) {
                throw error.response?.data?.message || 'Failed to fetch tasks';
            }
        },
        async createTask({ commit, state }, taskData) {
            try {
                const response = await axios.post(`${API_BASE_URL}/tasks`, taskData, {
                    headers: {
                        Authorization: `Bearer ${state.token}`
                    }
                });
                commit('ADD_TASK', response.data);
                return response.data;
            } catch (error) {
                throw error.response?.data?.message || 'Failed to create task';
            }
        },
        async updateTask({ commit, state }, { id, data }) {
            try {
                const response = await axios.put(`${API_BASE_URL}/tasks/${id}`, data, {
                    headers: {
                        Authorization: `Bearer ${state.token}`
                    }
                });
                commit('UPDATE_TASK', response.data);
                return response.data;
            } catch (error) {
                throw error.response?.data?.message || 'Failed to update task';
            }
        },
        async deleteTask({ commit, state }, id) {
            try {
                await axios.delete(`${API_BASE_URL}/tasks/${id}`, {
                    headers: {
                        Authorization: `Bearer ${state.token}`
                    }
                });
                commit('DELETE_TASK', id);
            } catch (error) {
                throw error.response?.data?.message || 'Failed to delete task';
            }
        },
        async fetchNotifications({ commit, state }) {
            try {
                const response = await axios.get(`${API_BASE_URL}/notifications`, {
                    params: { userId: state.user?._id },
                    headers: {
                        Authorization: `Bearer ${state.token}`
                    }
                });
                commit('SET_NOTIFICATIONS', response.data);
                return response.data;
            } catch (error) {
                throw error.response?.data?.message || 'Failed to fetch notifications';
            }
        },
        async markNotificationRead({ commit, state }, notificationId) {
            try {
                await axios.patch(
                    `${API_BASE_URL}/notifications/${notificationId}/read`,
                    { userId: state.user?._id },
                    {
                        headers: {
                            Authorization: `Bearer ${state.token}`
                        }
                    }
                );
                commit('MARK_NOTIFICATION_READ', notificationId);
            } catch (error) {
                throw error.response?.data?.message || 'Failed to mark notification as read';
            }
        },
        setupSocket({ commit, state }) {
            if (!state.token || !state.user) return;

            const NOTIFICATION_SERVICE_URL = process.env.NODE_ENV === 'production'
                ? window.location.origin
                : 'http://localhost:3003';

            socket = io(NOTIFICATION_SERVICE_URL, {
                auth: {
                    token: state.token
                },
                transports: ['websocket']
            });

            socket.on('connect', () => {
                console.log('Socket connected');
                commit('SET_SOCKET_CONNECTED', true);

                // Join user room
                socket.emit('join_user', state.user._id);
            });

            socket.on('disconnect', () => {
                console.log('Socket disconnected');
                commit('SET_SOCKET_CONNECTED', false);
            });

            socket.on('new_notification', (notification) => {
                commit('ADD_NOTIFICATION', notification);
            });

            socket.on('connect_error', (error) => {
                console.error('Socket connection error:', error);
            });
        },
        disconnectSocket() {
            if (socket) {
                socket.disconnect();
            }
        }
    },
    modules: {
    },
    getters: {
        isAuthenticated: state => !!state.token,
        unreadNotificationsCount: state =>
            state.notifications.filter(notification => !notification.read).length
    }
});