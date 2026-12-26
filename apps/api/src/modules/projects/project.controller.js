'use strict';

const { sendJson, readJsonBody } = require('../../http/http-utils');

/**
 * HTTP layer for projects. Returns true when the route was handled,
 * so app.js can compose feature modules without a framework.
 */
function createProjectController(service) {
  return async function handleProjectRoutes(req, res, url) {
    if (url.pathname === '/api/projects/summary' && req.method === 'GET') {
      sendJson(res, 200, { data: service.summarise() });
      return true;
    }

    if (url.pathname === '/api/projects' && req.method === 'GET') {
      const data = service.listProjects({
        search: url.searchParams.get('search') || '',
        domain: url.searchParams.get('domain') || '',
        status: url.searchParams.get('status') || '',
      });
      sendJson(res, 200, { data, meta: { count: data.length } });
      return true;
    }

    if (url.pathname === '/api/projects' && req.method === 'POST') {
      const project = service.createProject(await readJsonBody(req));
      sendJson(res, 201, { data: project });
      return true;
    }

    const match = url.pathname.match(/^\/api\/projects\/(\d+)$/);
    if (!match) return false;
    const id = Number(match[1]);

    if (req.method === 'GET') sendJson(res, 200, { data: service.getProject(id) });
    else if (req.method === 'PATCH') sendJson(res, 200, { data: service.updateProject(id, await readJsonBody(req)) });
    else if (req.method === 'DELETE') {
      service.deleteProject(id);
      res.writeHead(204);
      res.end();
    } else return false;
    return true;
  };
}

module.exports = { createProjectController };
