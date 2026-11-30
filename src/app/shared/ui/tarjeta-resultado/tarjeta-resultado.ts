import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { textoDistancia } from '../../../core/recomendacion/distancia';
import type { Recomendacion } from '../../../core/recomendacion/recomendacion.model';
import { nombreSitio } from '../../../core/wifi/nombres';
import { ALCALDIA_NAMES, type AlcaldiaId, type WifiSite } from '../../../core/wifi/wifi.model';

const puntos = (total: number) => `${total} ${total === 1 ? 'punto' : 'puntos'}`;

/**
 * Un sitio de la lista, con la estrella de favorito. Como resultado muestra su puntuación y
 * la razón; como favorito, solo sus datos, o que ya no está en ellos.
 */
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
  /** Ya se sabe si está guardado, así que la estrella responde. */
  readonly favoritoListo = input(false);
  readonly favoritosFallaron = input(false);
  readonly seleccionar = output<void>();
  readonly alternarFavorito = output<void>();

  protected readonly elSitio = computed(() => this.resultado()?.sitio ?? this.sitio());
  protected readonly nombre = computed(() => {
    const sitio = this.elSitio();
    if (sitio) return nombreSitio(sitio);
    const alcaldia = this.alcaldia();
    return alcaldia ? ALCALDIA_NAMES[alcaldia] : '';
  });
  protected readonly prefijo = computed(() =>
    this.modo() === 'favorito' ? 'Número' : 'Resultado',
  );
  /** El número distingue sitios con el mismo nombre. */
  protected readonly nombreEstrella = computed(() => {
    const numero = this.numero();
    if (numero === null) return `Favorito: ${this.nombre()}`;
    const tipo = this.modo() === 'favorito' ? 'número' : 'resultado';
    return `Favorito: ${this.nombre()}, ${tipo} ${numero}`;
  });
  protected readonly sinFavoritos = computed(() => {
    if (this.favoritoListo()) return null;
    return this.favoritosFallaron() ? 'No pudimos cargar tus favoritos' : 'Cargando favoritos…';
  });
  protected readonly lejania = computed(() => {
    const resultado = this.resultado();
    return resultado ? textoDistancia(resultado.distanciaM, resultado.rumbo) : this.distancia();
  });
  protected readonly enElSitio = computed(() => {
    const sitio = this.elSitio();
    return sitio ? `${puntos(sitio.accessPoints)} de acceso en el sitio` : '';
  });
  protected readonly alrededor = computed(() => {
    const resultado = this.resultado();
    return resultado ? `${puntos(resultado.puntosCercanos)} a menos de 250 m` : '';
  });

  protected pulsarEstrella(): void {
    // Con `aria-disabled` el botón sigue enfocable, así que la pulsación se descarta aquí.
    if (this.favoritoListo()) this.alternarFavorito.emit();
  }
}
