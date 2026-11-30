import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Marcador de posición mientras llega una lista. */
@Component({
  selector: 'app-esqueleto-lista',
  templateUrl: './esqueleto-lista.html',
  styleUrl: './esqueleto-lista.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsqueletoLista {
  readonly texto = input.required<string>();
  readonly filas = input.required<number>();

  protected readonly indices = computed(() => Array.from({ length: this.filas() }, (_, i) => i));
}
