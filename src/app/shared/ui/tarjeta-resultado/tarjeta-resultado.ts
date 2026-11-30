import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { Recomendacion } from '../../../core/recomendacion/recomendacion.model';

/** Un sitio recomendado, con sus datos y la razón de su puntuación. */
@Component({
  selector: 'app-tarjeta-resultado',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaResultado {
  readonly resultado = input.required<Recomendacion>();
  readonly numero = input.required<number>();
  readonly recomendado = input(false);
  readonly seleccionado = input(false);
  readonly seleccionar = output<void>();
}
