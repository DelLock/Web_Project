<template>
  <v-container>
    <v-row class="mb-4">
      <v-col>
        <h1>Welcome, {{ user?.username }}!</h1>
      </v-col>
      <v-col class="text-right">
        <v-btn to="/tasks/create" color="primary" class="mr-2">Create Task</v-btn>
        <v-menu>
          <template v-slot:activator="{ props }">
            <v-btn icon v-bind="props">
              <v-badge color="red" :content="unreadNotificationsCount" dot>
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
          <v-card-text class="text-h4">{{ tasks.length }}</v-card-text>
        </v-card>
      </v-col>
      <v-col md="4">
        <v-card color="primary">
          <v-card-title class="text-white">Completed Tasks</v-card-title>
          <v-card-text class="text-h4 text-white">{{ completedTasks.length }}</v-card-text>
        </v-card>
      </v-col>
      <v-col md="4">
        <v-card color="warning">
          <v-card-title class="text-white">Tasks Due Today</v-card-title>
          <v-card-text class="text-h4 text-white">{{ tasksDueToday.length }}</v-card-text>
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
              density="compact"
              variant="outlined"
            ></v-text-field>
          </v-card-title>
          
          <v-card-subtitle>
            <v-chip-group>
              <v-chip
                :color="filter === 'all' ? 'primary' : ''"
                @click="filter = 'all'"
                variant="outlined"
              >
                All
              </v-chip>
              <v-chip
                :color="filter === 'todo' ? 'primary' : ''"
                @click="filter = 'todo'"
                variant="outlined"
              >
                To Do
              </v-chip>
              <v-chip
                :color="filter === 'in-progress' ? 'primary' : ''"
                @click="filter = 'in-progress'"
                variant="outlined"
              >
                In Progress
              </v-chip>
              <v-chip
                :color="filter === 'completed' ? 'primary' : ''"
                @click="filter = 'completed'"
                variant="outlined"
              >
                Completed
              </v-chip>
            </v-chip-group>
          </v-card-subtitle>
          
          <v-table>
            <thead>
              <tr>
                <th 
                  v-for="header in headers" 
                  :key="header.key"
                  :class="{'sortable': header.sortable !== false}"
                  @click="header.sortable !== false && sortBy(header.key)"
                >
                  {{ header.title }}
                  <v-icon v-if="sortedColumn === header.key" small>
                    {{ sortDirection === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down' }}
                  </v-icon>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="task in sortedTasks" :key="task._id">
                <td>{{ task.title }}</td>
                <td>
                  <v-chip
                    :color="statusColor(task.status)"
                    size="small"
                    variant="outlined"
                  >
                    {{ getStatusText(task.status) }}
                  </v-chip>
                </td>
                <td>
                  <v-chip
                    :color="priorityColor(task.priority)"
                    size="small"
                    variant="outlined"
                  >
                    {{ getPriorityText(task.priority) }}
                  </v-chip>
                </td>
                <td>
                  {{ formatDate(task.dueDate) }}
                  <v-icon v-if="isOverdue(task)" color="red" size="small">mdi-alert</v-icon>
                </td>
                <td>
                  <v-btn icon @click="editTask(task._id)" size="small">
                    <v-icon color="primary">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn icon @click="deleteTask(task._id)" size="small">
                    <v-icon color="error">mdi-delete</v-icon>
                  </v-btn>
                </td>
              </tr>
              <tr v-if="sortedTasks.length === 0">
                <td :colspan="headers.length" class="text-center py-4">
                  No tasks found. <router-link to="/tasks/create">Create your first task</router-link>
                </td>
              </tr>
            </tbody>
          </v-table>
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
      sortedColumn: 'createdAt',
      sortDirection: 'desc',
      headers: [
        { title: 'Title', key: 'title' },
        { title: 'Status', key: 'status' },
        { title: 'Priority', key: 'priority' },
        { title: 'Due Date', key: 'dueDate' },
        { title: 'Actions', key: 'actions' }
      ],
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
    ...mapState(['user', 'tasks', 'notifications']),
    ...mapGetters(['unreadNotificationsCount']),
    filteredTasks() {
      if (!this.tasks || !Array.isArray(this.tasks)) return [];
      
      let filtered = this.tasks.filter(task => {
        if (this.filter === 'all') return true;
        return task.status === this.filter;
      });

      // Поиск по названию
      if (this.search) {
        const searchLower = this.search.toLowerCase();
        filtered = filtered.filter(task => 
          task.title && task.title.toLowerCase().includes(searchLower) ||
          (task.description && task.description.toLowerCase().includes(searchLower))
        );
      }

      return filtered;
    },
    sortedTasks() {
      if (!this.filteredTasks.length) return [];
      
      return [...this.filteredTasks].sort((a, b) => {
        let aValue = a[this.sortedColumn];
        let bValue = b[this.sortedColumn];
        
        // Для дат
        if (this.sortedColumn === 'dueDate' || this.sortedColumn === 'createdAt') {
          aValue = aValue ? new Date(aValue).getTime() : 0;
          bValue = bValue ? new Date(bValue).getTime() : 0;
        }
        
        // Для строк
        if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }
        
        if (this.sortDirection === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    },
    completedTasks() {
      if (!this.tasks || !Array.isArray(this.tasks)) return [];
      return this.tasks.filter(task => task.status === 'completed');
    },
    tasksDueToday() {
      if (!this.tasks || !Array.isArray(this.tasks)) return [];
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
        'todo': 'grey',
        'in-progress': 'blue',
        'completed': 'green'
      };
      return colors[status] || 'grey';
    },
    priorityColor(priority) {
      const colors = {
        'low': 'green',
        'medium': 'orange',
        'high': 'red'
      };
      return colors[priority] || 'grey';
    },
    getStatusText(status) {
      const statusMap = {
        'todo': 'To Do',
        'in-progress': 'In Progress',
        'completed': 'Completed'
      };
      return statusMap[status] || status;
    },
    getPriorityText(priority) {
      const priorityMap = {
        'low': 'Low',
        'medium': 'Medium',
        'high': 'High'
      };
      return priorityMap[priority] || priority;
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
    sortBy(column) {
      if (this.sortedColumn === column) {
        this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortedColumn = column;
        this.sortDirection = 'desc';
      }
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

<style scoped>
.sortable {
  cursor: pointer;
  user-select: none;
}

.sortable:hover {
  background-color: rgba(0, 0, 0, 0.04);
}

.v-table {
  width: 100%;
}

.v-table th {
  text-align: left;
  padding: 12px 16px;
  font-weight: 500;
}

.v-table td {
  padding: 12px 16px;
  vertical-align: middle;
}

.text-center {
  text-align: center;
}
</style>