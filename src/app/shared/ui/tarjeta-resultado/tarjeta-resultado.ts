import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { textoDistancia } from '../../../core/recomendacion/distancia';
import type { Recomendacion } from '../../../core/recomendacion/recomendacion.model';
import { nombreSitio } from '../../../core/wifi/nombres';

const puntos = (total: number) => `${total} ${total === 1 ? 'punto' : 'puntos'}`;

/** Un sitio recomendado, con sus datos y la razón de su puntuación. */
@Component({
  selector: 'app-tarjeta-resultado',
  templateUrl: './tarjeta-resultado.html',
  styleUrl: './tarjeta-resultado.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaResultado {
  readonly resultado = input.required<Recomendacion>();
  readonly numero = input.required<number>();
  readonly recomendado = input(false);
  readonly seleccionado = input(false);
  readonly seleccionar = output<void>();

  protected readonly nombre = computed(() => nombreSitio(this.resultado().sitio));
  protected readonly distancia = computed(() =>
    textoDistancia(this.resultado().distanciaM, this.resultado().rumbo),
  );
  protected readonly enElSitio = computed(
    () => `${puntos(this.resultado().sitio.accessPoints)} de acceso en el sitio`,
  );
  protected readonly alrededor = computed(
    () => `${puntos(this.resultado().puntosCercanos)} a menos de 250 m`,
  );
}
