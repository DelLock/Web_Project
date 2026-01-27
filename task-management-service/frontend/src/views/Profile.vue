<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card>
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>User Profile</v-toolbar-title>
          </v-toolbar>
          
          <v-card-text v-if="user">
            <v-form ref="form">
              <v-text-field
                :model-value="user.username || ''"
                label="Username"
                readonly
                variant="outlined"
              ></v-text-field>
              
              <v-text-field
                :model-value="user.email || ''"
                label="Email"
                readonly
                variant="outlined"
              ></v-text-field>
              
              <v-text-field
                :model-value="formatDate(user.createdAt)"
                label="Member Since"
                readonly
                variant="outlined"
              ></v-text-field>
            </v-form>
          </v-card-text>
          
          <v-card-text v-else class="text-center">
            <v-progress-circular
              indeterminate
              color="primary"
            ></v-progress-circular>
            <p class="mt-4">Loading profile...</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapState } from 'vuex';
import { format } from 'date-fns';

export default {
  computed: {
    ...mapState(['user'])
  },
  methods: {
    formatDate(date) {
      if (!date) return 'N/A';
      try {
        return format(new Date(date), 'MMM dd, yyyy');
      } catch (e) {
        return 'Invalid date';
      }
    }
  }
};
</script>