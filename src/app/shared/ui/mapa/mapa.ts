import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { Limites, PuntosGeoJson } from '../../../core/wifi/geojson';
import { EstadoPanel } from '../estado-panel/estado-panel';
import { CREAR_MAPA, type MapaActivo, type Marcador, type Origen } from './motor-mapa';

/**
 * Mapa con los puntos agrupados o con los resultados numerados. Se crea una sola vez y
 * después solo cambian sus datos y su encuadre.
 */
@Component({
  selector: 'app-mapa',
  imports: [EstadoPanel],
  templateUrl: './mapa.html',
  styleUrl: './mapa.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Mapa {
  readonly puntos = input.required<PuntosGeoJson>();
  readonly limites = input.required<Limites | null>();
  readonly marcadores = input<Marcador[]>([]);
  readonly origen = input<Origen | null>(null);
  readonly seleccion = input<string | null>(null);
  readonly seleccionar = output<string>();

  private readonly crearMapa = inject(CREAR_MAPA);
  private readonly lienzo = viewChild.required<ElementRef<HTMLElement>>('lienzo');
  private readonly activo = signal<MapaActivo | null>(null);
  protected readonly fallo = signal(false);
  /** Identifica el intento vigente, para descartar un mapa que llega tarde. */
  private intento = 0;

  constructor() {
    afterNextRender(() => void this.iniciar());
    effect(() => this.activo()?.mostrar(this.puntos()));
    effect(() => {
      const limites = this.limites();
      if (limites) this.activo()?.encuadrar(limites);
    });
    effect(() => this.activo()?.senalar(this.marcadores(), this.origen(), this.seleccion()));
    inject(DestroyRef).onDestroy(() => this.cerrar());
  }

  protected reintentar(): void {
    // El aviso desaparece con su botón enfocado.
    this.lienzo().nativeElement.focus();
    this.cerrar();
    this.fallo.set(false);
    void this.iniciar();
  }

  private async iniciar(): Promise<void> {
    const intento = ++this.intento;
    try {
      const mapa = await this.crearMapa({
        contenedor: this.lienzo().nativeElement,
        alFallar: () => this.fallo.set(true),
        alSeleccionar: (id) => this.seleccionar.emit(id),
      });
      if (intento === this.intento) this.activo.set(mapa);
      else mapa.destruir();
    } catch {
      if (intento === this.intento) this.fallo.set(true);
    }
  }

  private cerrar(): void {
    this.intento++;
    this.activo()?.destruir();
    this.activo.set(null);
  }
}
