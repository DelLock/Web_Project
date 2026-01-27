import { createRouter, createWebHistory } from 'vue-router';
import store from '../store';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/tasks/create',
    name: 'CreateTask',
    component: () => import('../views/CreateTask.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/tasks/:id/edit',
    name: 'EditTask',
    component: () => import('../views/EditTask.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/notifications',
    name: 'Notifications',
    component: () => import('../views/Notifications.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
});

router.beforeEach((to, from, next) => {
  const isAuthenticated = store.getters.isAuthenticated;
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    // Если пользователь не авторизован, редирект на логин
    next('/login');
  } else if (to.meta.requiresGuest && isAuthenticated) {
    // Если пользователь уже авторизован, но пытается зайти на логин/регистрацию
    next('/');
  } else if (to.name === 'Profile' && !store.state.user) {
    // Если на странице профиля, но данные пользователя не загружены
    // Сначала загружаем профиль
    store.dispatch('fetchUserProfile').then(() => {
      next();
    }).catch(() => {
      // Если не удалось загрузить профиль, разлогиниваем
      store.dispatch('logout');
      next('/login');
    });
  } else {
    next();
  }
});

export default router;