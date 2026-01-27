# Development stage
FROM node:18-alpine as development

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with legacy peer deps to handle version conflicts
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Create babel config file
RUN echo 'module.exports = { presets: ["@vue/cli-plugin-babel/preset"] };' > babel.config.js

# Expose port
EXPOSE 8080

# Start development server
CMD ["npm", "run", "serve"]

# Production build stage
FROM node:18-alpine as production-build

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production --legacy-peer-deps

COPY . .
RUN echo 'module.exports = { presets: ["@vue/cli-plugin-babel/preset"] };' > babel.config.js
RUN npm run build

# Production serve stage
FROM nginx:alpine as production-final

COPY --from=production-build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]