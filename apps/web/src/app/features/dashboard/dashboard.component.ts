import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ProjectApiService } from '../../core/api/project-api.service';
import { Project, ProjectSummary } from '../../core/models/project.model';
import { StatCardComponent } from '../../shared/components/stat-card.component';

/** Dashboard feature: summary cards plus the most recently updated projects. */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, StatCardComponent],
  template: `
    <main class="page">
      <p class="badge">Angular + Node.js demo</p>
      <h1>Enterprise Delivery Hub</h1>
      <p class="muted">
        A modular full-stack demo by Shahbaaz Khan. The API serves clearly labelled
        sample projects from memory; no real client data is used.
      </p>
      @if (error()) {
        <p class="error">{{ error() }} Start the API, then reload.</p>
      } @else if (summary(); as data) {
        <section class="grid stats">
          <app-stat-card label="Total projects" [value]="data.total" />
          <app-stat-card label="Active" [value]="data.byStatus.active" />
          <app-stat-card label="Planned" [value]="data.byStatus.planned" />
          <app-stat-card label="Completed" [value]="data.byStatus.completed" />
        </section>
        <p class="muted">Domains: {{ data.domains.join(', ') }}</p>
      } @else {
        <p class="muted">Loading summary from the Node API…</p>
      }
      <h2>Recent projects</h2>
      <section class="grid">
        @for (project of projects(); track project.id) {
          <article class="card">
            <h3>{{ project.name }}</h3>
            <p class="muted">{{ project.domain }} · {{ project.status }} · updated {{ project.updatedAt }}</p>
            <div class="chips">
              @for (tech of project.stack; track tech) { <span class="badge">{{ tech }}</span> }
            </div>
          </article>
        }
      </section>
      <p><a routerLink="/projects">Browse and filter all projects →</a></p>
    </main>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ProjectApiService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly summary = signal<ProjectSummary | null>(null);
  protected readonly projects = signal<Project[]>([]);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.api.getSummary().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (summary) => this.summary.set(summary),
      error: () => this.error.set('Could not reach the API.'),
    });
    this.api.listProjects().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (projects) => this.projects.set(projects.slice(0, 4)),
      error: () => this.error.set('Could not reach the API.'),
    });
  }
}
