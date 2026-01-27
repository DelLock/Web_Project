import { createStore } from 'vuex';
import axios from 'axios';
import io from 'socket.io-client';

let socket = null;

// Создаем экземпляр axios с базовым URL
const api = axios.create({
    baseURL: '/api'
});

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
        console.log('Setting user:', user);
        state.user = user;
    },
    SET_TOKEN(state, token) {
        console.log('Setting token:', token);
        state.token = token;
        localStorage.setItem('token', token);
    },
    CLEAR_AUTH(state) {
        console.log('Clearing auth data');
        state.user = null;
        state.token = null;
        state.tasks = [];
        state.notifications = [];
        state.socketConnected = false;
        
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        sessionStorage.clear();
    },
    SET_TASKS(state, tasks) {
        // Убедимся, что это массив
        state.tasks = Array.isArray(tasks) ? tasks : [];
    },
    ADD_TASK(state, task) {
        // Проверяем, нет ли уже задачи с таким ID
        const exists = state.tasks.find(t => t._id === task._id);
        if (!exists) {
            state.tasks.unshift(task);
        } else {
            // Если задача уже существует, обновляем ее
            const index = state.tasks.findIndex(t => t._id === task._id);
            if (index !== -1) {
                state.tasks.splice(index, 1, task);
            }
        }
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
        state.notifications = Array.isArray(notifications) ? notifications : [];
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
    async login({ commit, dispatch }, credentials) {
        console.log('Attempting login with:', credentials);
        try {
            const response = await api.post('/auth/login', credentials);
            console.log('Login response:', response.data);
            commit('SET_USER', response.data);
            commit('SET_TOKEN', response.data.token);
            
            // Загружаем профиль пользователя
            await dispatch('fetchUserProfile');
            
            // Настраиваем WebSocket
            dispatch('setupSocket');
            
            return response.data;
        } catch (error) {
            console.error('Login API error:', error.response || error);
            let errorMessage = 'Login failed';
            
            if (error.response) {
                if (error.response.data) {
                    if (typeof error.response.data === 'string') {
                        errorMessage = error.response.data;
                    } else if (error.response.data.message) {
                        errorMessage = error.response.data.message;
                    } else if (error.response.data.error) {
                        errorMessage = error.response.data.error;
                    }
                }
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            throw errorMessage;
        }
    },
    async register({ commit }, userData) {
        console.log('Attempting registration with:', userData);
        try {
            const response = await api.post('/auth/register', userData);
            console.log('Registration response:', response.data);
            commit('SET_USER', response.data);
            commit('SET_TOKEN', response.data.token);
            return response.data;
        } catch (error) {
            console.error('Registration API error:', error.response || error);
            let errorMessage = 'Registration failed';
            
            if (error.response) {
                // Обработка разных форматов ошибок
                if (error.response.data) {
                    if (typeof error.response.data === 'string') {
                        errorMessage = error.response.data;
                    } else if (error.response.data.message) {
                        errorMessage = error.response.data.message;
                    } else if (error.response.data.error) {
                        errorMessage = error.response.data.error;
                    }
                }
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            throw errorMessage;
        }
    },
        async logout({ commit }) {
        commit('CLEAR_AUTH');
        commit('SET_TASKS', []);
        commit('SET_NOTIFICATIONS', []);
        commit('SET_SOCKET_CONNECTED', false);
        
        if (socket) {
            socket.disconnect();
            socket = null;
        }
        
        return Promise.resolve();
    },
        async fetchUserProfile({ commit, state }) {
            try {
                // Добавляем токен в заголовок
                const response = await api.get('/users/profile', {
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
        const response = await api.get('/tasks', {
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
        const response = await api.post('/tasks', taskData, {
            headers: {
                Authorization: `Bearer ${state.token}`
            }
        });
        
        // ВАЖНО: Проверяем, нет ли уже такой задачи в массиве
        commit('ADD_TASK', response.data);
        return response.data;
      } catch (error) {
        throw error.response?.data?.message || 'Failed to create task';
      }
    },
        async updateTask({ commit, state }, { id, data }) {
            try {
                const response = await api.put(`/tasks/${id}`, data, {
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
                await api.delete(`/tasks/${id}`, {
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
                const response = await api.get('/notifications', {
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
                await api.patch(
                    `/notifications/${notificationId}/read`,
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

            socket = io('http://localhost:8080', {
                path: '/socket.io',
                auth: {
                    token: state.token
                },
                transports: ['websocket', 'polling']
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
    unreadNotificationsCount: state => {
      if (!state.notifications || !Array.isArray(state.notifications)) return 0;
      return state.notifications.filter(notification => !notification.read).length;
    }
}
});