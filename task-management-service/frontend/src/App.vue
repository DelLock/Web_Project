<template>
  <v-app>
    <v-app-bar app color="primary" dark>
      <v-toolbar-title>
        <router-link to="/" class="white--text text-decoration-none">
          Task Management Service
        </router-link>
      </v-toolbar-title>
      
      <v-spacer></v-spacer>
      
      <v-btn v-if="!isAuthenticated" to="/login" text>Login</v-btn>
      <v-btn v-if="!isAuthenticated" to="/register" text>Register</v-btn>
      
      <v-menu v-if="isAuthenticated" offset-y>
        <template v-slot:activator="{ on, attrs }">
          <v-btn icon v-bind="attrs" v-on="on">
            <v-icon>mdi-account-circle</v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item to="/profile">
            <v-list-item-title>Profile</v-list-item-title>
          </v-list-item>
          <v-list-item @click="logout">
            <v-list-item-title>Logout</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>
    
    <v-main>
      <router-view />
    </v-main>
    
    <v-footer app>
      <span>&copy; {{ new Date().getFullYear() }} Task Management Service</span>
    </v-footer>
    
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      timeout="3000"
    >
      {{ snackbar.text }}
      <template v-slot:action="{ attrs }">
        <v-btn text v-bind="attrs" @click="snackbar.show = false">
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
    ...mapGetters(['isAuthenticated'])
  },
  methods: {
    ...mapActions(['logout', 'fetchUserProfile']),
    showSnackbar(text, color = 'success') {
      this.snackbar.text = text;
      this.snackbar.color = color;
      this.snackbar.show = true;
    }
  },
  async created() {
    if (this.token) {
      try {
        await this.fetchUserProfile();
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
  beforeDestroy() {
    this.$store.dispatch('disconnectSocket');
  }
};
</script>

<style scoped>
.router-link {
  text-decoration: none;
  color: white;
}
</style>