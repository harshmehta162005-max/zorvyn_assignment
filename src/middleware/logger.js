const morgan = require('morgan');

// Use 'dev' format for development, 'combined' for production
const logger = morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev');

module.exports = logger;