import { Routes } from '@angular/router';

/**
 * Cada vista debe empezar con un `h2` con `tabindex="-1"`: el shell lo enfoca al cambiar
 * de sección desde la barra o la navegación inferior.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'mapa' },
  {
    path: 'mapa',
    title: 'Mapa · Wi-Fi CDMX',
    loadComponent: () => import('./features/mapa/vista-mapa').then((m) => m.VistaMapa),
  },
  {
    path: 'recomendacion',
    title: 'Recomendación · Wi-Fi CDMX',
    loadComponent: () =>
      import('./features/recomendacion/vista-recomendacion').then((m) => m.VistaRecomendacion),
  },
  {
    path: 'favoritos',
    title: 'Favoritos · Wi-Fi CDMX',
    loadComponent: () =>
      import('./features/favoritos/vista-favoritos').then((m) => m.VistaFavoritos),
  },
  { path: '**', redirectTo: 'mapa' },
];
