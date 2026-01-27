<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="elevation-12">
          <v-toolbar color="primary" density="compact">
            <v-toolbar-title>Login</v-toolbar-title>
          </v-toolbar>
          
          <v-alert
            v-if="error"
            type="error"
            class="ma-4"
          >
            {{ error }}
          </v-alert>
          
          <v-card-text>
            <v-form ref="form" @submit.prevent="submitForm">
              <v-text-field
                v-model="email"
                :rules="emailRules"
                label="Email"
                prepend-icon="mdi-email"
                required
                variant="outlined"
              ></v-text-field>
              
              <v-text-field
                v-model="password"
                :rules="passwordRules"
                label="Password"
                prepend-icon="mdi-lock"
                type="password"
                required
                variant="outlined"
              ></v-text-field>
              
              <v-btn
                type="submit"
                color="primary"
                block
                :loading="loading"
                @click="submitForm"
              >
                Login
              </v-btn>
              
              <v-card-actions class="justify-center mt-4">
                <span>Don't have an account?</span>
                <v-btn variant="text" to="/register" color="primary">Register</v-btn>
              </v-card-actions>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  data() {
    return {
      email: '',
      password: '',
      loading: false,
      error: null,
      emailRules: [
        v => !!v || 'Email is required',
        v => /.+@.+/.test(v) || 'Email must be valid'
      ],
      passwordRules: [
        v => !!v || 'Password is required',
        v => (v && v.length >= 6) || 'Password must be at least 6 characters'
      ]
    };
  },
  methods: {
    ...mapActions(['login']),
    async submitForm() {
  this.error = null;
  
  // Валидация формы
  const { valid } = await this.$refs.form.validate();
  if (!valid) {
    this.error = 'Please fill in all required fields';
    return;
  }
  
  this.loading = true;
  try {
    await this.login({
      email: this.email,
      password: this.password
    });
    
    // Загружаем профиль пользователя
    await this.$store.dispatch('fetchUserProfile');
    
    // Redirect to dashboard
    this.$router.push('/');
    
  } catch (error) {
    console.error('Login error:', error);
    this.error = error;
  } finally {
    this.loading = false;
  }
}
  }
};
</script>