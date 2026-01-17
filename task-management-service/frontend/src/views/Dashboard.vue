<template>
  <v-container>
    <v-row class="mb-4">
      <v-col>
        <h1>Welcome, {{ user?.username }}!</h1>
      </v-col>
      <v-col class="text-right">
        <v-btn to="/tasks/create" color="primary" class="mr-2">Create Task</v-btn>
        <v-menu offset-y>
          <template v-slot:activator="{ on, attrs }">
            <v-btn icon v-bind="attrs" v-on="on">
              <v-badge color="red" :content="unreadNotificationsCount" overlap>
                <v-icon>mdi-bell</v-icon>
              </v-badge>
            </v-btn>
          </template>
          <v-list>
            <v-list-item to="/notifications">
              <v-list-item-title>View All Notifications</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </v-col>
    </v-row>
    
    <v-row class="mb-4">
      <v-col md="4">
        <v-card>
          <v-card-title>Total Tasks</v-card-title>
          <v-card-text class="display-1">{{ tasks.length }}</v-card-text>
        </v-card>
      </v-col>
      <v-col md="4">
        <v-card color="primary" dark>
          <v-card-title>Completed Tasks</v-card-title>
          <v-card-text class="display-1">{{ completedTasks.length }}</v-card-text>
        </v-card>
      </v-col>
      <v-col md="4">
        <v-card color="warning" dark>
          <v-card-title>Tasks Due Today</v-card-title>
          <v-card-text class="display-1">{{ tasksDueToday.length }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col>
        <v-card>
          <v-card-title>
            My Tasks
            <v-spacer></v-spacer>
            <v-text-field
              v-model="search"
              append-icon="mdi-magnify"
              label="Search"
              single-line
              hide-details
            ></v-text-field>
          </v-card-title>
          
          <v-card-subtitle>
            <v-chip-group column>
              <v-chip
                :color="filter === 'all' ? 'primary' : ''"
                @click="filter = 'all'"
                label
              >
                All
              </v-chip>
              <v-chip
                :color="filter === 'todo' ? 'primary' : ''"
                @click="filter = 'todo'"
                label
              >
                To Do
              </v-chip>
              <v-chip
                :color="filter === 'in-progress' ? 'primary' : ''"
                @click="filter = 'in-progress'"
                label
              >
                In Progress
              </v-chip>
              <v-chip
                :color="filter === 'completed' ? 'primary' : ''"
                @click="filter = 'completed'"
                label
              >
                Completed
              </v-chip>
            </v-chip-group>
          </v-card-subtitle>
          
          <v-data-table
            :headers="headers"
            :items="filteredTasks"
            :search="search"
            :loading="loading"
            sort-by="createdAt"
            sort-desc
          >
            <template v-slot:item.status="{ item }">
              <v-chip
                :color="statusColor(item.status)"
                small
                label
              >
                {{ item.status }}
              </v-chip>
            </template>
            <template v-slot:item.priority="{ item }">
              <v-chip
                :color="priorityColor(item.priority)"
                small
                label
              >
                {{ item.priority }}
              </v-chip>
            </template>
            <template v-slot:item.dueDate="{ item }">
              {{ formatDate(item.dueDate) }}
              <v-icon v-if="isOverdue(item)" color="red" small>mdi-alert</v-icon>
            </template>
            <template v-slot:item.actions="{ item }">
              <v-btn icon @click="editTask(item._id)">
                <v-icon small color="primary">mdi-pencil</v-icon>
              </v-btn>
              <v-btn icon @click="deleteTask(item._id)">
                <v-icon small color="error">mdi-delete</v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';
import { format, isToday, isPast } from 'date-fns';

export default {
  data() {
    return {
      search: '',
      filter: 'all',
      headers: [
        { text: 'Title', value: 'title' },
        { text: 'Status', value: 'status' },
        { text: 'Priority', value: 'priority' },
        { text: 'Due Date', value: 'dueDate' },
        { text: 'Actions', value: 'actions', sortable: false }
      ],
      loading: false
    };
  },
  computed: {
    ...mapState(['user', 'tasks', 'notifications']),
    ...mapGetters(['unreadNotificationsCount']),
    filteredTasks() {
      return this.tasks.filter(task => {
        if (this.filter === 'all') return true;
        return task.status === this.filter;
      });
    },
    completedTasks() {
      return this.tasks.filter(task => task.status === 'completed');
    },
    tasksDueToday() {
      return this.tasks.filter(task => {
        if (!task.dueDate) return false;
        return isToday(new Date(task.dueDate));
      });
    }
  },
  methods: {
    ...mapActions(['fetchTasks', 'deleteTask']),
    statusColor(status) {
      const colors = {
        'todo': 'gray',
        'in-progress': 'blue',
        'completed': 'green'
      };
      return colors[status] || 'gray';
    },
    priorityColor(priority) {
      const colors = {
        'low': 'green',
        'medium': 'orange',
        'high': 'red'
      };
      return colors[priority] || 'gray';
    },
    formatDate(date) {
      if (!date) return '-';
      return format(new Date(date), 'MMM dd, yyyy');
    },
    isOverdue(task) {
      if (!task.dueDate || task.status === 'completed') return false;
      return isPast(new Date(task.dueDate));
    },
    editTask(id) {
      this.$router.push(`/tasks/${id}/edit`);
    },
    async loadTasks() {
      this.loading = true;
      try {
        await this.fetchTasks();
      } catch (error) {
        console.error('Failed to fetch tasks:', error);
      } finally {
        this.loading = false;
      }
    }
  },
  async created() {
    await this.loadTasks();
  }
};
</script>