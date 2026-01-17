module.exports = {
  devServer: {
    proxy: {
      '^/api': {
        target: 'http://user-service:3001',
        changeOrigin: true,
        pathRewrite: { '^/api/auth': '/api/auth' }
      },
      '^/api/users': {
        target: 'http://user-service:3001',
        changeOrigin: true
      },
      '^/api/tasks': {
        target: 'http://task-service:3002',
        changeOrigin: true
      },
      '^/api/notifications': {
        target: 'http://notification-service:3003',
        changeOrigin: true
      }
    }
  },
  publicPath: process.env.NODE_ENV === 'production' ? '/app/' : '/'
};