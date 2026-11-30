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
import { FiltroStore } from './core/filtro/filtro.store';
import { RecomendacionStore } from './core/recomendacion/recomendacion.store';
import { VistaStore } from './core/vista/vista.store';
import { aGeoJson, limitesDe } from './core/wifi/geojson';
import { nombreSitio } from './core/wifi/nombres';
import { BarraSuperior } from './shared/ui/barra-superior/barra-superior';
import { EstadoPanel } from './shared/ui/estado-panel/estado-panel';
import { Mapa } from './shared/ui/mapa/mapa';
import type { Marcador } from './shared/ui/mapa/motor-mapa';
import { NavInferior } from './shared/ui/nav-inferior/nav-inferior';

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

  protected readonly recomendacion = inject(RecomendacionStore);
  private readonly vista = inject(VistaStore);

  /** En Recomendación el mapa muestra la página actual en lugar de todos los puntos. */
  private readonly resultados = computed(() =>
    this.vista.seccion() === 'recomendacion' ? this.recomendacion.deLaPagina() : [],
  );
  private readonly hayResultados = computed(() => this.resultados().length > 0);

  protected readonly marcadores = computed<Marcador[]>(() =>
    this.resultados().map(({ numero, sitio }) => ({
      id: sitio.id,
      numero,
      nombre: nombreSitio(sitio),
      lat: sitio.lat,
      lng: sitio.lng,
    })),
  );
  protected readonly origen = computed(() =>
    this.hayResultados() ? this.recomendacion.origen() : null,
  );
  protected readonly seleccion = computed(() =>
    this.hayResultados() ? this.recomendacion.seleccion() : null,
  );
  protected readonly puntos = computed(() =>
    aGeoJson(this.hayResultados() ? [] : this.filtro.visibles()),
  );
  protected readonly limites = computed(() => {
    const origen = this.origen();
    return limitesDe(origen ? [origen, ...this.marcadores()] : this.filtro.visibles());
  });
  /** Solo cambia la composición en móvil; en escritorio se ven la lista y el mapa. */
  protected readonly soloLista = computed(
    () => this.vista.seccion() === 'recomendacion' && this.vista.vistaMovil() === 'lista',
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
