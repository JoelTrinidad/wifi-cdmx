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
import { alLlegarDesdeLaBusqueda } from '../../core/filtro/enfocar-busqueda';
import { FiltroStore } from '../../core/filtro/filtro.store';
import { RecomendacionStore } from '../../core/recomendacion/recomendacion.store';
import { ALCALDIA_NAMES } from '../../core/wifi/wifi.model';
import { WifiStore } from '../../core/wifi/wifi.store';
import { EsqueletoLista } from '../../shared/ui/esqueleto-lista/esqueleto-lista';
import { EstadoPanel } from '../../shared/ui/estado-panel/estado-panel';
import { Paginador } from '../../shared/ui/paginador/paginador';
import { SelectorAlcaldia } from '../../shared/ui/selector-alcaldia/selector-alcaldia';
import { TarjetaResultado } from '../../shared/ui/tarjeta-resultado/tarjeta-resultado';

/** Sitios ordenados por puntuación desde el centro de la alcaldía elegida. */
@Component({
  selector: 'app-vista-recomendacion',
  imports: [EsqueletoLista, EstadoPanel, Paginador, SelectorAlcaldia, TarjetaResultado],
  templateUrl: './vista-recomendacion.html',
  styleUrl: './vista-recomendacion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaRecomendacion {
  protected readonly datos = inject(WifiStore);
  protected readonly filtro = inject(FiltroStore);
  protected readonly recomendacion = inject(RecomendacionStore);
  private readonly injector = inject(Injector);
  private readonly selector = viewChild(SelectorAlcaldia);
  private readonly encabezado = viewChild<ElementRef<HTMLElement>>('encabezado');

  protected readonly nombreAlcaldia = computed(() => {
    const alcaldia = this.filtro.alcaldia();
    return alcaldia ? ALCALDIA_NAMES[alcaldia] : '';
  });

  /** Lo que se anuncia a los lectores de pantalla al cambiar la lista. */
  protected readonly anuncio = computed(() => {
    const total = this.recomendacion.resultados().length;
    if (this.datos.estado() !== 'listo' || !this.filtro.alcaldia() || total === 0) return '';

    const pagina = `Página ${this.recomendacion.pagina()} de ${this.recomendacion.paginas()}`;
    if (this.recomendacion.pagina() > 1) return pagina;
    const sitios = total === 1 ? 'sitio' : 'sitios';
    return `${total} ${sitios} en ${this.nombreAlcaldia()}, ordenados por puntuación. ${pagina}.`;
  });

  constructor() {
    alLlegarDesdeLaBusqueda(() => this.selector()?.enfocar());
  }

  protected cambiarPagina(pagina: number): void {
    this.recomendacion.irA(pagina);
    // La lista nueva empieza arriba: el foco va a su encabezado.
    afterNextRender(() => this.encabezado()?.nativeElement.focus(), { injector: this.injector });
  }

  protected verTodaLaCiudad(): void {
    void this.filtro.elegir(null);
  }
}
