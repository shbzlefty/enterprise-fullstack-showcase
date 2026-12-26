export type ProjectStatus = 'planned' | 'active' | 'completed';

export interface Project {
  id: number;
  name: string;
  domain: string;
  status: ProjectStatus;
  stack: string[];
  owner: string;
  updatedAt: string;
}

export interface ProjectSummary {
  total: number;
  byStatus: Record<ProjectStatus, number>;
  domains: string[];
}

export interface ProjectFilters {
  search?: string;
  domain?: string;
  status?: ProjectStatus | '';
}

export interface ApiResponse<T> {
  data: T;
  meta?: { count: number };
}
