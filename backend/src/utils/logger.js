const pino = require('pino');

const logger = pino({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', 'password', '*.password', 'refreshToken'],
    remove: true,
  },
  base: { app: 'propzar-api' },
  timestamp: pino.stdTimeFunctions.isoTime,
});

module.exports = logger;
