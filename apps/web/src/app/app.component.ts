import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

/** Application shell: header navigation plus the routed feature outlet. */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header>
      <a class="brand" routerLink="/">Enterprise Delivery Hub</a>
      <nav>
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
        <a routerLink="/projects" routerLinkActive="active">Projects</a>
      </nav>
    </header>
    <router-outlet />
    <footer class="page muted">Built with Angular and Node.js · Sample data only</footer>
  `,
  styles: [`
    header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1rem max(1rem, calc((100% - 1120px) / 2));
      border-bottom: 1px solid #30363d; background: #161b22;
    }
    .brand { color: #e6edf3; font-weight: 700; text-decoration: none; }
    nav { display: flex; gap: 1rem; }
    nav a { color: #8b949e; text-decoration: none; }
    nav a.active { color: #e6edf3; font-weight: 600; }
  `],
})
export class AppComponent {}
