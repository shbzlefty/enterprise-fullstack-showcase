'use strict';

/**
 * In-memory repository for the demo.
 * Seed rows are clearly labelled sample data, not real client projects.
 * Swap this class for a PostgreSQL-backed implementation without
 * changing the service or controller layers.
 */
const seedProjects = [
  { id: 1, name: 'Sample Banking Portal', domain: 'Banking', status: 'active', stack: ['Angular', 'NestJS', 'PostgreSQL'], owner: 'Demo Team', updatedAt: '2026-12-20' },
  { id: 2, name: 'Sample Claims Workflow', domain: 'Insurance', status: 'active', stack: ['Angular', 'Node.js', 'GraphQL'], owner: 'Demo Team', updatedAt: '2026-12-18' },
  { id: 3, name: 'Sample Care Coordination', domain: 'Healthcare', status: 'planned', stack: ['TypeScript', 'FastAPI', 'PostgreSQL'], owner: 'Demo Team', updatedAt: '2026-12-15' },
  { id: 4, name: 'Sample Supply Tracker', domain: 'Supply Chain', status: 'completed', stack: ['React', 'Node.js', 'MongoDB'], owner: 'Demo Team', updatedAt: '2026-12-10' },
];

class ProjectRepository {
  constructor(projects = seedProjects) {
    this.projects = projects.map((project) => ({ ...project, stack: [...project.stack] }));
    this.nextId = Math.max(0, ...this.projects.map((project) => project.id)) + 1;
  }

  findAll() {
    return this.projects.map((project) => ({ ...project, stack: [...project.stack] }));
  }

  findById(id) {
    const project = this.projects.find((item) => item.id === id);
    return project ? { ...project, stack: [...project.stack] } : null;
  }

  create(data) {
    const project = { id: this.nextId++, ...data, updatedAt: new Date().toISOString().slice(0, 10) };
    this.projects.unshift(project);
    return { ...project, stack: [...project.stack] };
  }

  update(id, patch) {
    const index = this.projects.findIndex((item) => item.id === id);
    if (index === -1) return null;
    this.projects[index] = { ...this.projects[index], ...patch, id, updatedAt: new Date().toISOString().slice(0, 10) };
    return { ...this.projects[index], stack: [...this.projects[index].stack] };
  }

  remove(id) {
    const index = this.projects.findIndex((item) => item.id === id);
    if (index === -1) return false;
    this.projects.splice(index, 1);
    return true;
  }
}

module.exports = { ProjectRepository, seedProjects };
