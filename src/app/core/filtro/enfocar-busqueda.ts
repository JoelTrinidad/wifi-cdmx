import { afterNextRender, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Si la vista se abrió al usar la búsqueda, ejecuta `enfocar` cuando ya está dibujada.
 * Se llama en un contexto de inyección, como el constructor de la vista.
 */
export function alLlegarDesdeLaBusqueda(enfocar: () => void): void {
  const router = inject(Router);
  const navegacion = router.currentNavigation() ?? router.lastSuccessfulNavigation();
  if (navegacion?.extras.state?.['enfocarBusqueda'] === true) afterNextRender(enfocar);
}
