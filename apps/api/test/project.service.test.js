'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ProjectRepository } = require('../src/modules/projects/project.repository');
const { ProjectService } = require('../src/modules/projects/project.service');

function makeService() {
  return new ProjectService(new ProjectRepository([]));
}

test('creates a project with defaults', () => {
  const service = makeService();
  const project = service.createProject({ name: 'Demo', domain: 'Banking' });
  assert.equal(project.id, 1);
  assert.equal(project.status, 'planned');
  assert.equal(project.owner, 'Unassigned');
  assert.deepEqual(project.stack, []);
});

test('rejects invalid status and missing name', () => {
  const service = makeService();
  assert.throws(() => service.createProject({ domain: 'Banking' }), /name is required/);
  assert.throws(
    () => service.createProject({ name: 'Demo', domain: 'Banking', status: 'live' }),
    /status must be one of/,
  );
});

test('filters, updates, summarises and deletes projects', () => {
  const service = makeService();
  const created = service.createProject({
    name: 'Angular Portal', domain: 'Insurance', status: 'active', stack: ['Angular', 'Angular'],
  });
  assert.deepEqual(created.stack, ['Angular']);
  assert.equal(service.listProjects({ search: 'angular' }).length, 1);
  assert.equal(service.listProjects({ domain: 'Banking' }).length, 0);
  assert.equal(service.updateProject(created.id, { status: 'completed' }).status, 'completed');
  assert.deepEqual(service.summarise(), {
    total: 1,
    byStatus: { planned: 0, active: 0, completed: 1 },
    domains: ['Insurance'],
  });
  service.deleteProject(created.id);
  assert.throws(() => service.getProject(created.id), /Project not found/);
});
