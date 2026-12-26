'use strict';

const http = require('node:http');
const { applyCors, sendJson } = require('./http/http-utils');
const { ProjectRepository } = require('./modules/projects/project.repository');
const { ProjectService } = require('./modules/projects/project.service');
const { createProjectController } = require('./modules/projects/project.controller');

/**
 * Composition root: wires modules together and exposes one handler.
 * Add a feature by creating src/modules/<feature>/ and registering
 * its controller in the handlers list below.
 */
function createApp(config, dependencies = {}) {
  const projectService = dependencies.projectService
    || new ProjectService(new ProjectRepository());
  const handlers = [createProjectController(projectService)];

  async function handler(req, res) {
    try {
      if (applyCors(req, res, config.corsOrigin)) return;
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

      if (url.pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { data: { status: 'ok', service: 'enterprise-showcase-api', environment: config.nodeEnv } });
        return;
      }

      for (const handle of handlers) {
        if (await handle(req, res, url)) return;
      }
      sendJson(res, 404, { error: { message: 'Route not found' } });
    } catch (error) {
      const status = error.status || 500;
      if (status >= 500) console.error(error);
      sendJson(res, status, { error: { message: status >= 500 ? 'Internal server error' : error.message } });
    }
  }

  return { handler, server: http.createServer(handler), projectService };
}

module.exports = { createApp };
