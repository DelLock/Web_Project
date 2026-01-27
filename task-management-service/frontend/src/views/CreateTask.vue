<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card>
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>Create New Task</v-toolbar-title>
            <v-spacer></v-spacer>
            <v-btn icon to="/">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-toolbar>
          
          <v-card-text>
            <v-form ref="form" @submit.prevent="submitForm">
              <v-text-field
                v-model="task.title"
                :rules="[v => !!v || 'Title is required']"
                label="Title"
                required
                variant="outlined"
              ></v-text-field>
              
              <v-textarea
                v-model="task.description"
                label="Description"
                variant="outlined"
                rows="3"
              ></v-textarea>
              
              <v-row>
                <v-col cols="6">
                  <v-select
                    v-model="task.priority"
                    :items="priorityOptions"
                    item-title="title"
                    item-value="value"
                    label="Priority"
                    variant="outlined"
                  ></v-select>
                </v-col>
                <v-col cols="6">
                  <v-select
                    v-model="task.status"
                    :items="statusOptions"
                    item-title="title"
                    item-value="value"
                    label="Status"
                    variant="outlined"
                  ></v-select>
                </v-col>
              </v-row>
              
              <v-text-field
                v-model="task.dueDate"
                label="Due Date"
                type="date"
                variant="outlined"
                :min="new Date().toISOString().split('T')[0]"
              ></v-text-field>
              
              <v-btn
                type="submit"
                color="primary"
                block
                :loading="loading"
                :disabled="loading"
              >
                Create Task
              </v-btn>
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
      task: {
        title: '',
        description: '',
        priority: 'medium',
        status: 'todo',
        dueDate: null
      },
      loading: false,
      isSubmitting: false,
      priorityOptions: [
        { title: 'Low', value: 'low' },
        { title: 'Medium', value: 'medium' },
        { title: 'High', value: 'high' }
      ],
      statusOptions: [
        { title: 'To Do', value: 'todo' },
        { title: 'In Progress', value: 'in-progress' },
        { title: 'Completed', value: 'completed' }
      ]
    };
  },
  methods: {
    ...mapActions(['createTask']),
    async submitForm() {
      // Предотвращаем двойной сабмит
      if (this.isSubmitting) return;
      this.isSubmitting = true;
      
      // Проверяем валидацию формы
      const { valid } = await this.$refs.form.validate();
      
      if (!valid) {
        alert('Please fill in all required fields');
        this.isSubmitting = false;
        return;
      }
      
      this.loading = true;
      try {
        // Подготовка данных для отправки
        const taskData = {
          title: this.task.title,
          description: this.task.description,
          priority: this.task.priority,
          status: this.task.status
        };
        
        // Добавляем dueDate только если он указан
        if (this.task.dueDate) {
          taskData.dueDate = new Date(this.task.dueDate).toISOString();
        }
        
        console.log('Creating task with data:', taskData);
        
        await this.createTask(taskData);
        
        // Даем время для обновления store перед переходом
        setTimeout(() => {
          this.$router.push('/');
          if (this.$snackbar) {
            this.$snackbar.show({
              text: 'Task created successfully',
              color: 'success'
            });
          }
        }, 100);
        
      } catch (error) {
        console.error('Error creating task:', error);
        alert('Error creating task: ' + error);
      } finally {
        this.loading = false;
        this.isSubmitting = false;
      }
    }
  }
};
</script>