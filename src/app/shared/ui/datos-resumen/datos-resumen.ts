import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const NUMERO = new Intl.NumberFormat('es-MX');

// En UTC porque la fecha llega sin hora: en la zona de México se mostraría un día antes.
const FECHA = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Cifras de los datos y su atribución. */
@Component({
  selector: 'app-datos-resumen',
  templateUrl: './datos-resumen.html',
  styleUrl: './datos-resumen.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatosResumen {
  readonly sitios = input.required<number>();
  readonly alcaldias = input.required<number>();
  /** Fecha de los datos como `AAAA-MM-DD`. */
  readonly fecha = input.required<string>();

  protected readonly totalSitios = computed(() => NUMERO.format(this.sitios()));
  protected readonly fechaVisible = computed(() => FECHA.format(new Date(this.fecha())));
}
