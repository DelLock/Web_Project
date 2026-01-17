<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="elevation-12">
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>Login</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-form ref="form" @submit.prevent="login">
              <v-text-field
                v-model="email"
                :rules="emailRules"
                label="Email"
                prepend-icon="mdi-email"
                required
                outlined
              ></v-text-field>
              
              <v-text-field
                v-model="password"
                :rules="passwordRules"
                label="Password"
                prepend-icon="mdi-lock"
                type="password"
                required
                outlined
              ></v-text-field>
              
              <v-btn
                type="submit"
                color="primary"
                block
                :loading="loading"
              >
                Login
              </v-btn>
              
              <v-card-actions class="justify-center">
                <span>Don't have an account?</span>
                <v-btn text to="/register" color="primary">Register</v-btn>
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
      if (this.$refs.form.validate()) {
        this.loading = true;
        try {
          await this.login({
            email: this.email,
            password: this.password
          });
          
          // Redirect to dashboard
          this.$router.push('/');
        } catch (error) {
          this.$snackbar.show({
            text: error,
            color: 'error'
          });
        } finally {
          this.loading = false;
        }
      }
    }
  }
};
</script>