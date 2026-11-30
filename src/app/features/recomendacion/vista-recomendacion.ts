import {
  afterNextRender,
  afterRenderEffect,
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
import { VistaStore } from '../../core/vista/vista.store';
import { ALCALDIA_NAMES } from '../../core/wifi/wifi.model';
import { WifiStore } from '../../core/wifi/wifi.store';
import { ConmutadorVista } from '../../shared/ui/conmutador-vista/conmutador-vista';
import { EsqueletoLista } from '../../shared/ui/esqueleto-lista/esqueleto-lista';
import { EstadoPanel } from '../../shared/ui/estado-panel/estado-panel';
import { Paginador } from '../../shared/ui/paginador/paginador';
import { SelectorAlcaldia } from '../../shared/ui/selector-alcaldia/selector-alcaldia';
import { TarjetaResultado } from '../../shared/ui/tarjeta-resultado/tarjeta-resultado';

/** Sitios ordenados por puntuación desde el centro de la alcaldía elegida. */
@Component({
  selector: 'app-vista-recomendacion',
  imports: [
    ConmutadorVista,
    EsqueletoLista,
    EstadoPanel,
    Paginador,
    SelectorAlcaldia,
    TarjetaResultado,
  ],
  templateUrl: './vista-recomendacion.html',
  styleUrl: './vista-recomendacion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.ver-mapa]': "vista.vistaMovil() === 'mapa' && hayResultados()" },
})
export class VistaRecomendacion {
  protected readonly datos = inject(WifiStore);
  protected readonly filtro = inject(FiltroStore);
  protected readonly recomendacion = inject(RecomendacionStore);
  protected readonly vista = inject(VistaStore);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly selector = viewChild(SelectorAlcaldia);
  private readonly encabezado = viewChild<ElementRef<HTMLElement>>('encabezado');

  protected readonly nombreAlcaldia = computed(() => {
    const alcaldia = this.filtro.alcaldia();
    return alcaldia ? ALCALDIA_NAMES[alcaldia] : '';
  });

  protected readonly hayResultados = computed(
    () => this.datos.estado() === 'listo' && this.recomendacion.resultados().length > 0,
  );

  /** Lo que se anuncia a los lectores de pantalla al cambiar la lista. */
  protected readonly anuncio = computed(() => {
    if (!this.hayResultados()) return '';
    const total = this.recomendacion.resultados().length;

    const pagina = `Página ${this.recomendacion.pagina()} de ${this.recomendacion.paginas()}`;
    if (this.recomendacion.pagina() > 1) return pagina;
    const sitios = total === 1 ? 'sitio' : 'sitios';
    return `${total} ${sitios} en ${this.nombreAlcaldia()}, ordenados por puntuación. ${pagina}.`;
  });

  constructor() {
    alLlegarDesdeLaBusqueda(() => this.selector()?.enfocar());

    // Un sitio elegido en el mapa puede estar fuera de la parte visible de la lista. En
    // «Ver mapa» solo queda su tarjeta, y lo que no debe perderse es el conmutador.
    afterRenderEffect(() => {
      const elegido = this.recomendacion.seleccion();
      const enMapa = this.vista.vistaMovil() === 'mapa';
      if (!elegido && !enMapa) return;
      const destino = enMapa ? 'app-conmutador-vista' : 'li.seleccionado';
      this.host.nativeElement.querySelector(destino)?.scrollIntoView?.({ block: 'nearest' });
    });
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
