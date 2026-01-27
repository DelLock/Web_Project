Task Management System
A modern, microservices-based task management application with real-time notifications, built with Vue.js 3, Node.js, MongoDB, and Docker.

🚀 Features
🔐 User Authentication - JWT-based authentication with secure password hashing

📝 Task Management - Full CRUD operations for tasks with filtering and sorting

🔔 Real-time Notifications - Instant notifications via WebSocket with email fallback

🐳 Dockerized - Easy deployment with Docker and Docker Compose

📱 Responsive UI - Mobile-friendly interface built with Vuetify 3

🧩 Microservices Architecture - Independent services for scalability

🚀 Quick Start
Prerequisites
Docker and Docker Compose installed

Node.js (v14 or higher) for development

Git for version control

Method 1: Docker Compose (Recommended)

Clone the repository

///

git clone https://github.com/yourusername/task-management-system.git

cd task-management-system

///

Start all services

///

docker-compose up -d

///

Access the application

Frontend: http://localhost:8080

User Service API: http://localhost:3001

Task Service API: http://localhost:3002

Notification Service API: http://localhost:3003
