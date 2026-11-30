import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Anterior y siguiente, con la página actual. */
@Component({
  selector: 'app-paginador',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Paginador {
  readonly pagina = input.required<number>();
  readonly total = input.required<number>();
  readonly cambio = output<number>();
}
