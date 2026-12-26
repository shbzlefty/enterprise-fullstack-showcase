import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProjectApiService } from '../../core/api/project-api.service';
import { Project, ProjectStatus } from '../../core/models/project.model';

/** Projects feature: search, filter and create sample projects via the API. */
@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="page">
      <p><a routerLink="/">← Dashboard</a></p>
      <h1>Projects</h1>
      <p class="muted">Sample data served by the Node API. Changes are kept in memory only and reset when the API restarts.</p>

      <form class="toolbar" (ngSubmit)="load()">
        <input name="search" [(ngModel)]="search" placeholder="Search name, domain, owner or stack" />
        <select name="status" [(ngModel)]="status">
          <option value="">All statuses</option>
          <option value="planned">Planned</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
        <button class="primary" type="submit">Filter</button>
      </form>

      @if (error()) { <p class="error">{{ error() }}</p> }

      <section class="grid">
        @for (project of projects(); track project.id) {
          <article class="card">
            <h2>{{ project.name }}</h2>
            <p class="muted">{{ project.domain }} · {{ project.status }} · {{ project.owner }} · updated {{ project.updatedAt }}</p>
            <div class="chips">
              @for (tech of project.stack; track tech) { <span class="badge">{{ tech }}</span> }
            </div>
          </article>
        } @empty {
          <p class="muted">No projects match the current filters.</p>
        }
      </section>

      <h2>Add a sample project</h2>
      <form class="toolbar" (ngSubmit)="create()">
        <input name="newName" [(ngModel)]="newName" required placeholder="Project name" />
        <input name="newDomain" [(ngModel)]="newDomain" required placeholder="Domain" />
        <button class="primary" type="submit">Create</button>
      </form>
    </main>
  `,
})
export class ProjectListComponent implements OnInit {
  private readonly api = inject(ProjectApiService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly projects = signal<Project[]>([]);
  protected readonly error = signal('');
  protected search = '';
  protected status: ProjectStatus | '' = '';
  protected newName = '';
  protected newDomain = '';

  ngOnInit(): void { this.load(); }

  protected load(): void {
    this.api.listProjects({ search: this.search, status: this.status })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => { this.projects.set(projects); this.error.set(''); },
        error: () => this.error.set('Could not reach the API. Start it, then reload.'),
      });
  }

  protected create(): void {
    if (!this.newName.trim() || !this.newDomain.trim()) return;
    this.api.createProject({ name: this.newName.trim(), domain: this.newDomain.trim(), status: 'planned', stack: ['Angular', 'Node.js'] })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => { this.newName = ''; this.newDomain = ''; this.load(); },
        error: () => this.error.set('Could not create the project. Check the API is running.'),
      });
  }
}
