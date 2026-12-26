'use strict';

/** Centralised, validated runtime configuration for the API. */
function loadConfig(env = process.env) {
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: ${env.PORT}`);
  }
  return Object.freeze({
    port,
    host: env.HOST || '127.0.0.1',
    corsOrigin: env.CORS_ORIGIN || 'http://localhost:4200',
    nodeEnv: env.NODE_ENV || 'development',
  });
}

module.exports = { loadConfig };
