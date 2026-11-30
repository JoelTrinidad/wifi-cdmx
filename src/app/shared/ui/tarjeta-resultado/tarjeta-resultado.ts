import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { textoDistancia } from '../../../core/recomendacion/distancia';
import type { Recomendacion } from '../../../core/recomendacion/recomendacion.model';
import type { AlcaldiaId, WifiSite } from '../../../core/wifi/wifi.model';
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
  readonly modo = input<'resultado' | 'favorito'>('resultado');
  readonly resultado = input<Recomendacion | null>(null);
  /** Solo en modo favorito; `null` si el sitio ya no está en los datos. */
  readonly sitio = input<WifiSite | null>(null);
  /** Nombra un favorito cuyo sitio ya no está en los datos. */
  readonly alcaldia = input<AlcaldiaId | null>(null);
  readonly numero = input<number | null>(null);
  /** Solo en modo favorito; en un resultado sale de la recomendación. */
  readonly distancia = input<string | null>(null);
  readonly recomendado = input(false);
  readonly seleccionado = input(false);
  readonly favorito = input(false);
  readonly favoritoListo = input(false);
  readonly favoritosFallaron = input(false);
  readonly seleccionar = output<void>();
  readonly alternarFavorito = output<void>();

  protected readonly nombre = computed(() => {
    const resultado = this.resultado();
    return resultado ? nombreSitio(resultado.sitio) : '';
  });
  protected readonly lejania = computed(() => {
    const resultado = this.resultado();
    return resultado ? textoDistancia(resultado.distanciaM, resultado.rumbo) : '';
  });
  protected readonly enElSitio = computed(() => {
    const resultado = this.resultado();
    return resultado ? `${puntos(resultado.sitio.accessPoints)} de acceso en el sitio` : '';
  });
  protected readonly alrededor = computed(() => {
    const resultado = this.resultado();
    return resultado ? `${puntos(resultado.puntosCercanos)} a menos de 250 m` : '';
  });
}
