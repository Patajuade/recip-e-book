import { Routes } from '@angular/router';
import { marker } from '@jsverse/transloco-keys-manager/marker';

export const plannerRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./week/week').then((m) => m.Week),
    title: marker('planner.week.pageTitle'),
  },
  {
    path: 'moments',
    loadComponent: () =>
      import('./meal-moments/meal-moments').then((m) => m.MealMoments),
    title: marker('planner.moments.pageTitle'),
  },
];
