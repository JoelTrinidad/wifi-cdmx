import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Marcador de posición mientras llega una lista. */
@Component({
  selector: 'app-esqueleto-lista',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsqueletoLista {
  readonly texto = input.required<string>();
  readonly filas = input.required<number>();
}
