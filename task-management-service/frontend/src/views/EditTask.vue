<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card>
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>Edit Task</v-toolbar-title>
            <v-spacer></v-spacer>
            <v-btn icon to="/">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-toolbar>
          
          <v-card-text>
            <v-form ref="form" @submit.prevent="updateTask">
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
                v-model="formattedDueDate"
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
                @click="updateTask"
              >
                Update Task
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import { format, parseISO } from 'date-fns';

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
  computed: {
    ...mapState(['tasks']),
    formattedDueDate: {
      get() {
        if (!this.task.dueDate) return '';
        try {
          return format(parseISO(this.task.dueDate), 'yyyy-MM-dd');
        } catch (e) {
          return '';
        }
      },
      set(value) {
        if (value) {
          this.task.dueDate = new Date(value).toISOString();
        } else {
          this.task.dueDate = null;
        }
      }
    }
  },
  methods: {
    ...mapActions(['updateTask', 'fetchTasks']),
    async loadTask() {
      const taskId = this.$route.params.id;
      await this.fetchTasks();
      const task = this.tasks.find(t => t._id === taskId);
      if (task) {
        this.task = { ...task };
      } else {
        this.$router.push('/');
      }
    },
    async submitForm() {
      // Проверяем валидацию формы
      const { valid } = await this.$refs.form.validate();
      
      if (!valid) {
        alert('Please fill in all required fields');
        return;
      }
      
      this.loading = true;
      try {
        const taskData = {
          title: this.task.title,
          description: this.task.description,
          priority: this.task.priority,
          status: this.task.status
        };
        
        if (this.task.dueDate) {
          taskData.dueDate = this.task.dueDate;
        }
        
        await this.updateTask({
          id: this.$route.params.id,
          data: taskData
        });
        
        this.$router.push('/');
        if (this.$snackbar) {
          this.$snackbar.show({
            text: 'Task updated successfully',
            color: 'success'
          });
        }
      } catch (error) {
        console.error('Error updating task:', error);
        alert('Error updating task: ' + error);
      } finally {
        this.loading = false;
      }
    }
  },
  async created() {
    await this.loadTask();
  }
};
</script>