import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ListaFavoritosStore } from './core/favoritos/lista-favoritos.store';
import { FiltroStore } from './core/filtro/filtro.store';
import { RecomendacionStore } from './core/recomendacion/recomendacion.store';
import { VistaStore } from './core/vista/vista.store';
import { aGeoJson, limitesDe } from './core/wifi/geojson';
import { nombreSitio } from './core/wifi/nombres';
import type { WifiSite } from './core/wifi/wifi.model';
import { BarraSuperior } from './shared/ui/barra-superior/barra-superior';
import { EstadoPanel } from './shared/ui/estado-panel/estado-panel';
import { Mapa } from './shared/ui/mapa/mapa';
import type { Marcador, Origen } from './shared/ui/mapa/motor-mapa';
import { NavInferior } from './shared/ui/nav-inferior/nav-inferior';

function marcadorDe(sitio: WifiSite, numero: number, prefijo?: string): Marcador {
  const { id, lat, lng } = sitio;
  return { id, numero, nombre: nombreSitio(sitio), lat, lng, prefijo };
}

/**
 * Shell de la app: salto al panel, barra, panel con la vista de cada ruta, mapa y
 * navegación inferior. Al cambiar de sección desde la navegación, lleva el foco al
 * encabezado de la vista nueva.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BarraSuperior, NavInferior, Mapa, EstadoPanel],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly filtro = inject(FiltroStore);

  private readonly recomendacion = inject(RecomendacionStore);
  private readonly favoritos = inject(ListaFavoritosStore);
  private readonly vista = inject(VistaStore);

  /**
   * En Recomendación el mapa señala la página actual, y en Favoritos, los guardados, en
   * lugar de todos los puntos.
   */
  protected readonly marcadores = computed<Marcador[]>(() => {
    switch (this.vista.seccion()) {
      case 'recomendacion':
        return this.recomendacion
          .deLaPagina()
          .map(({ sitio, numero }) => marcadorDe(sitio, numero));
      case 'favoritos':
        return this.favoritos
          .elementos()
          .flatMap(({ sitio, numero }) =>
            sitio && numero ? [marcadorDe(sitio, numero, 'Favorito')] : [],
          );
      default:
        return [];
    }
  });
  private readonly hayMarcadores = computed(() => this.marcadores().length > 0);
  /** El store que corresponde a lo que el mapa señala. */
  private readonly senalado = computed(() =>
    this.vista.seccion() === 'favoritos' ? this.favoritos : this.recomendacion,
  );

  protected readonly origen = computed<Origen | null>(() => {
    const origen = this.hayMarcadores() ? this.senalado().origen() : null;
    return origen && this.recomendacion.desdeUbicacion()
      ? { ...origen, esUbicacion: true }
      : origen;
  });
  protected readonly seleccion = computed(() =>
    this.hayMarcadores() ? this.senalado().seleccion() : null,
  );
  protected readonly puntos = computed(() =>
    aGeoJson(this.hayMarcadores() ? [] : this.filtro.visibles()),
  );
  protected readonly limites = computed(() => {
    const origen = this.origen();
    return limitesDe(origen ? [origen, ...this.marcadores()] : this.filtro.visibles());
  });
  /** Solo cambia la composición en móvil; en escritorio se ven la lista y el mapa. */
  protected readonly soloLista = computed(
    () => this.vista.seccion() !== 'mapa' && this.vista.vistaMovil() === 'lista',
  );

  constructor() {
    // Solo las navegaciones de la barra y de la navegación inferior llevan la marca
    // enfocarPanel. Así, al cambiar de sección el foco va al encabezado de la vista
    // nueva, y la carga inicial o las navegaciones por código no lo mueven.
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const estado = this.router.lastSuccessfulNavigation()?.extras.state;
        if (estado?.['enfocarPanel'] === true) {
          afterNextRender(() => this.enfocarEncabezado(), { injector: this.injector });
        }
      });
  }

  protected seleccionarEnElMapa(id: string): void {
    this.senalado().seleccionar(id);
  }

  /**
   * Con `<base href="/">`, un `href="#panel"` simple navegaría a `/#panel`, así que
   * el enlace se resuelve aquí: cancela la navegación y mueve el foco al panel.
   */
  protected saltarAlPanel(evento: Event): void {
    evento.preventDefault();
    this.panel().nativeElement.focus();
  }

  /** Si falla la descarga del código del mapa, solo una recarga vuelve a pedirlo. */
  protected recargarPagina(): void {
    location.reload();
  }

  /** Si la vista no tiene `h2`, el foco se queda donde estaba en lugar de perderse. */
  private enfocarEncabezado(): void {
    this.panel().nativeElement.querySelector<HTMLElement>('h2')?.focus();
  }
}
