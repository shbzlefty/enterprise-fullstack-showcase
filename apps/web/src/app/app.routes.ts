import { Routes } from '@angular/router';

/** Feature routes are lazy-loaded so each feature stays its own bundle chunk. */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Dashboard · Enterprise Delivery Hub',
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./features/projects/project-list.component').then((m) => m.ProjectListComponent),
    title: 'Projects · Enterprise Delivery Hub',
  },
  { path: '**', redirectTo: '' },
];
