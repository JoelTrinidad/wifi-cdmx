import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Cifras de los datos y su atribución. */
@Component({
  selector: 'app-datos-resumen',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatosResumen {
  readonly sitios = input.required<number>();
  readonly alcaldias = input.required<number>();
  readonly fecha = input.required<string>();
}
