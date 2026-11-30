import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Anterior y siguiente, con la página actual. */
@Component({
  selector: 'app-paginador',
  templateUrl: './paginador.html',
  styleUrl: './paginador.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Paginador {
  readonly pagina = input.required<number>();
  readonly total = input.required<number>();
  readonly cambio = output<number>();

  protected ir(destino: number): void {
    // Los extremos usan aria-disabled, que conserva el foco pero no bloquea el clic.
    if (destino >= 1 && destino <= this.total()) this.cambio.emit(destino);
  }
}
