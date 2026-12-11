import { Routes } from '@angular/router';
import { marker } from '@jsverse/transloco-keys-manager/marker';

export const plannerRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./week/week').then((m) => m.Week),
    title: marker('planner.week.pageTitle'),
  },
];
