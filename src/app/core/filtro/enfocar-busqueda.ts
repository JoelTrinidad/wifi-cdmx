import { afterNextRender, inject } from '@angular/core';
import { Router } from '@angular/router';

/** El control de la búsqueda desde el que se navegó. */
export type ControlDeBusqueda = 'selector' | 'ubicacion';

/**
 * Si la vista se abrió al usar la búsqueda, ejecuta `enfocar` con el control usado cuando
 * ya está dibujada. Se llama en un contexto de inyección, como el constructor de la vista.
 */
export function alLlegarDesdeLaBusqueda(enfocar: (control: ControlDeBusqueda) => void): void {
  const router = inject(Router);
  const navegacion = router.currentNavigation() ?? router.lastSuccessfulNavigation();
  const control: unknown = navegacion?.extras.state?.['enfocarBusqueda'];
  if (control === 'selector' || control === 'ubicacion') {
    afterNextRender(() => enfocar(control));
  }
}
