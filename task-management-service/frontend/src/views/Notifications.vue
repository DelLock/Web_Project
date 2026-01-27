<template>
  <v-container>
    <v-row>
      <v-col>
        <v-card>
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>Notifications</v-toolbar-title>
            <v-spacer></v-spacer>
            <v-btn icon @click="markAllAsRead" :disabled="notifications.length === 0">
              <v-icon>mdi-check-all</v-icon>
            </v-btn>
          </v-toolbar>
          
          <v-list three-line>
            <v-list-item
              v-for="notification in notifications"
              :key="notification._id"
              :class="{ 'grey lighten-4': !notification.read }"
            >
              <v-list-item-content>
                <v-list-item-title>{{ notification.message }}</v-list-item-title>
                <v-list-item-subtitle>
                  {{ formatDate(notification.createdAt) }}
                </v-list-item-subtitle>
              </v-list-item-content>
              
              <v-list-item-action>
                <v-btn
                  icon
                  @click="markAsRead(notification._id)"
                  v-if="!notification.read"
                >
                  <v-icon color="primary">mdi-check</v-icon>
                </v-btn>
                <v-icon v-else color="success">mdi-check-circle</v-icon>
              </v-list-item-action>
            </v-list-item>
            
            <v-list-item v-if="notifications.length === 0">
              <v-list-item-content>
                <v-list-item-title class="text-center">
                  No notifications yet
                </v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import { format } from 'date-fns';

export default {
  data() {
    return {
      loading: false
    };
  },
  computed: {
    ...mapState(['notifications'])
  },
  methods: {
    ...mapActions(['fetchNotifications', 'markNotificationRead']),
    formatDate(date) {
      return format(new Date(date), 'MMM dd, yyyy HH:mm');
    },
    async markAsRead(id) {
      try {
        await this.markNotificationRead(id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    },
    async markAllAsRead() {
      this.loading = true;
      try {
        for (const notification of this.notifications) {
          if (!notification.read) {
            await this.markNotificationRead(notification._id);
          }
        }
      } catch (error) {
        console.error('Failed to mark all as read:', error);
      } finally {
        this.loading = false;
      }
    }
  },
  async created() {
    await this.fetchNotifications();
  }
};
</script>