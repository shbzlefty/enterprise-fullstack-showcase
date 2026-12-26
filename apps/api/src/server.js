'use strict';

const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

const config = loadConfig();
const { server } = createApp(config);

server.listen(config.port, config.host, () => {
  console.log(`API listening on http://${config.host}:${config.port}`);
  console.log(`Health check: http://${config.host}:${config.port}/api/health`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
