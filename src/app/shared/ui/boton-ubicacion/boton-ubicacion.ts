import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { EstadoUbicacion } from '../../../core/ubicacion/ubicacion.store';

/** Botón para usar la ubicación, con el aviso de por qué no se pudo obtener. */
@Component({
  selector: 'app-boton-ubicacion',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BotonUbicacion {
  readonly estado = input.required<EstadoUbicacion>();
  /** Si el navegador puede dar la ubicación. */
  readonly disponible = input.required<boolean>();
  readonly usar = output<void>();

  enfocar(): void {
    // Sin comportamiento todavía.
  }
}
