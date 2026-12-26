'use strict';

const ALLOWED_STATUSES = ['planned', 'active', 'completed'];

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function cleanText(value, field, { required = false, max = 120 } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw httpError(400, `${field} is required`);
    return undefined;
  }
  if (typeof value !== 'string') throw httpError(400, `${field} must be a string`);
  const trimmed = value.trim();
  if (required && !trimmed) throw httpError(400, `${field} is required`);
  if (trimmed.length > max) throw httpError(400, `${field} must be ${max} characters or fewer`);
  return trimmed;
}

function cleanStack(value) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !item.trim())) {
    throw httpError(400, 'stack must be an array of non-empty strings');
  }
  return [...new Set(value.map((item) => item.trim()))].slice(0, 12);
}

/** Business rules for projects. Depends only on a repository interface. */
class ProjectService {
  constructor(repository) {
    this.repository = repository;
  }

  listProjects({ search = '', domain = '', status = '' } = {}) {
    const term = search.trim().toLowerCase();
    return this.repository.findAll().filter((project) => {
      const matchesSearch = !term || [project.name, project.domain, project.owner, ...project.stack]
        .join(' ').toLowerCase().includes(term);
      const matchesDomain = !domain || project.domain.toLowerCase() === domain.toLowerCase();
      const matchesStatus = !status || project.status === status;
      return matchesSearch && matchesDomain && matchesStatus;
    });
  }

  getProject(id) {
    const project = this.repository.findById(id);
    if (!project) throw httpError(404, 'Project not found');
    return project;
  }

  createProject(input = {}) {
    return this.repository.create(this.validate(input, { partial: false }));
  }

  updateProject(id, input = {}) {
    this.getProject(id);
    const patch = this.validate(input, { partial: true });
    if (!Object.keys(patch).length) throw httpError(400, 'No editable fields supplied');
    return this.repository.update(id, patch);
  }

  deleteProject(id) {
    if (!this.repository.remove(id)) throw httpError(404, 'Project not found');
  }

  summarise() {
    const projects = this.repository.findAll();
    const byStatus = Object.fromEntries(ALLOWED_STATUSES.map((status) => [status, 0]));
    const domains = new Set();
    for (const project of projects) {
      byStatus[project.status] = (byStatus[project.status] || 0) + 1;
      domains.add(project.domain);
    }
    return { total: projects.length, byStatus, domains: [...domains].sort() };
  }

  validate(input, { partial }) {
    const data = {};
    const name = cleanText(input.name, 'name', { required: !partial });
    const domain = cleanText(input.domain, 'domain', { required: !partial, max: 60 });
    const owner = cleanText(input.owner, 'owner', { max: 80 });
    const stack = cleanStack(input.stack);
    if (name !== undefined) data.name = name;
    if (domain !== undefined) data.domain = domain;
    if (owner !== undefined) data.owner = owner;
    if (stack !== undefined) data.stack = stack;
    if (input.status !== undefined) {
      if (!ALLOWED_STATUSES.includes(input.status)) {
        throw httpError(400, `status must be one of: ${ALLOWED_STATUSES.join(', ')}`);
      }
      data.status = input.status;
    } else if (!partial) data.status = 'planned';
    if (!partial && data.stack === undefined) data.stack = [];
    if (!partial && data.owner === undefined) data.owner = 'Unassigned';
    return data;
  }
}

module.exports = { ProjectService, ALLOWED_STATUSES };
