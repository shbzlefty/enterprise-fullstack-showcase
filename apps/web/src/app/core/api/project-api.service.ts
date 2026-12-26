import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse, Project, ProjectFilters, ProjectSummary } from '../models/project.model';

/**
 * Single gateway to the Node API. Feature components depend on this
 * service, never on raw URLs, so the API base can move in one place.
 */
@Injectable({ providedIn: 'root' })
export class ProjectApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://127.0.0.1:3000/api';

  listProjects(filters: ProjectFilters = {}): Observable<Project[]> {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.domain) params = params.set('domain', filters.domain);
    if (filters.status) params = params.set('status', filters.status);
    return this.http
      .get<ApiResponse<Project[]>>(`${this.baseUrl}/projects`, { params })
      .pipe(map((response) => response.data));
  }

  getSummary(): Observable<ProjectSummary> {
    return this.http
      .get<ApiResponse<ProjectSummary>>(`${this.baseUrl}/projects/summary`)
      .pipe(map((response) => response.data));
  }

  createProject(input: Pick<Project, 'name' | 'domain'> & Partial<Project>): Observable<Project> {
    return this.http
      .post<ApiResponse<Project>>(`${this.baseUrl}/projects`, input)
      .pipe(map((response) => response.data));
  }
}
