<template>
  <v-app>
    <v-app-bar color="primary" density="compact">
      <v-app-bar-title>
        <router-link to="/" class="text-white text-decoration-none">
          Task Management Service
        </router-link>
      </v-app-bar-title>
      
      <v-spacer></v-spacer>
      
      <template v-if="!isAuthenticated">
        <v-btn to="/login" variant="text" class="text-white">Login</v-btn>
        <v-btn to="/register" variant="text" class="text-white">Register</v-btn>
      </template>
      
      <template v-else>
        <v-btn to="/tasks/create" variant="text" class="text-white mr-2">Create Task</v-btn>
        
        <!-- Уведомления -->
        <v-menu>
          <template v-slot:activator="{ props }">
            <v-btn icon v-bind="props" class="text-white mr-2">
              <v-badge v-if="unreadNotificationsCount > 0" color="red" :content="unreadNotificationsCount" dot>
                <v-icon>mdi-bell</v-icon>
              </v-badge>
              <v-icon v-else>mdi-bell-outline</v-icon>
            </v-btn>
          </template>
          <v-list>
            <v-list-item to="/notifications">
              <v-list-item-title>View All Notifications</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
        
        <!-- Меню пользователя -->
        <v-menu>
          <template v-slot:activator="{ props }">
            <v-btn variant="text" v-bind="props" class="text-white">
              <v-icon left>mdi-account-circle</v-icon>
              {{ user?.username }}
            </v-btn>
          </template>
          <v-list>
            <v-list-item to="/profile">
              <v-list-item-icon>
                <v-icon>mdi-account</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Profile</v-list-item-title>
            </v-list-item>
            <v-divider></v-divider>
            <v-list-item @click="handleLogout">
              <v-list-item-icon>
                <v-icon>mdi-logout</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </template>
    </v-app-bar>
    
    <v-main>
      <v-container fluid>
        <router-view />
      </v-container>
    </v-main>
    
    <v-footer app>
      <v-col class="text-center">
        &copy; {{ new Date().getFullYear() }} Task Management Service
      </v-col>
    </v-footer>
    
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      timeout="3000"
    >
      {{ snackbar.text }}
      <template v-slot:actions>
        <v-btn
          variant="text"
          @click="snackbar.show = false"
        >
          Close
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';

export default {
  data() {
    return {
      snackbar: {
        show: false,
        text: '',
        color: 'success'
      }
    };
  },
  computed: {
    ...mapState(['user', 'token']),
    ...mapGetters(['isAuthenticated', 'unreadNotificationsCount'])
  },
  methods: {
    ...mapActions(['logout']),
    async handleLogout() {
      try {
        // Сначала перенаправляем на логин
        this.$router.push('/login');
        
        // Затем делаем logout
        await this.logout();
        
        // Показываем сообщение
        this.showSnackbar('Successfully logged out', 'success');
        
        // Принудительно перезагружаем страницу для полного сброса состояния
        setTimeout(() => {
          window.location.reload();
        }, 500);
        
      } catch (error) {
        console.error('Logout error:', error);
        this.showSnackbar('Logout failed', 'error');
      }
    },
    showSnackbar(text, color = 'success') {
      this.snackbar.text = text;
      this.snackbar.color = color;
      this.snackbar.show = true;
    }
  },
  async created() {
    if (this.token) {
      try {
        await this.$store.dispatch('fetchUserProfile');
        this.$store.dispatch('setupSocket');
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
      }
    }
  },
  mounted() {
    // Global snackbar handler
    this.$snackbar = {
      show: (options) => {
        this.snackbar.text = options.text;
        this.snackbar.color = options.color || 'success';
        this.snackbar.show = true;
      }
    };
  },
  beforeUnmount() {
    this.$store.dispatch('disconnectSocket');
  }
};
</script>

<style scoped>
.text-decoration-none {
  text-decoration: none;
}

.text-white {
  color: white !important;
}
</style>