import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type TipoEstado = 'vacio' | 'error-datos';

/** Mensaje de un estado sin contenido, con una acción opcional. */
@Component({
  selector: 'app-estado-panel',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstadoPanel {
  readonly tipo = input.required<TipoEstado>();
  readonly conAccion = input(true);
  readonly accion = output<void>();
}
