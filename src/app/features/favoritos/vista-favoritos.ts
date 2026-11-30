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
import { Router } from '@angular/router';
import { FavoritosStore, type CambioFallido } from '../../core/favoritos/favoritos.store';
import {
  ListaFavoritosStore,
  type ElementoFavorito,
} from '../../core/favoritos/lista-favoritos.store';
import { FiltroStore } from '../../core/filtro/filtro.store';
import { VistaStore } from '../../core/vista/vista.store';
import { ALCALDIA_NAMES } from '../../core/wifi/wifi.model';
import { WifiStore } from '../../core/wifi/wifi.store';
import { ConmutadorVista } from '../../shared/ui/conmutador-vista/conmutador-vista';
import { EsqueletoLista } from '../../shared/ui/esqueleto-lista/esqueleto-lista';
import { EstadoPanel } from '../../shared/ui/estado-panel/estado-panel';
import { enfocarEstrella } from '../../shared/ui/tarjeta-resultado/enfocar-estrella';
import { TarjetaResultado } from '../../shared/ui/tarjeta-resultado/tarjeta-resultado';

/** Sitios guardados en este navegador, con su número en el mapa. */
@Component({
  selector: 'app-vista-favoritos',
  imports: [ConmutadorVista, EsqueletoLista, EstadoPanel, TarjetaResultado],
  templateUrl: './vista-favoritos.html',
  styleUrl: './vista-favoritos.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.ver-mapa]': "vista.vistaMovil() === 'mapa' && hayEnElMapa()" },
})
export class VistaFavoritos {
  protected readonly datos = inject(WifiStore);
  protected readonly favoritos = inject(FavoritosStore);
  protected readonly lista = inject(ListaFavoritosStore);
  protected readonly vista = inject(VistaStore);
  private readonly filtro = inject(FiltroStore);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');

  protected readonly nombreAlcaldia = computed(() => {
    const alcaldia = this.filtro.alcaldia();
    return alcaldia ? ALCALDIA_NAMES[alcaldia] : '';
  });
  protected readonly hayEnElMapa = computed(
    () => this.datos.estado() === 'listo' && this.lista.elementos().some(({ sitio }) => sitio),
  );

  constructor() {
    this.favoritos.cargar();

    // Igual que en Recomendación: sigue al sitio elegido en el mapa.
    afterRenderEffect(() => {
      const elegido = this.lista.seleccion();
      const enMapa = this.vista.vistaMovil() === 'mapa';
      if (!elegido && !enMapa) return;
      const destino = enMapa ? 'app-conmutador-vista' : 'li.seleccionado';
      this.host.nativeElement.querySelector(destino)?.scrollIntoView?.({ block: 'nearest' });
    });

    // Un favorito que no se pudo quitar reaparece, y el foco regresa a su estrella.
    afterRenderEffect(() => {
      const fallo = this.favoritos.fallo();
      if (fallo) enfocarEstrella(this.host.nativeElement, fallo.favorito.siteId);
    });
  }

  protected quitar({ favorito }: ElementoFavorito, posicion: number): void {
    void this.favoritos.quitar(favorito);
    // La tarjeta desaparece: el foco pasa a la que ocupa su lugar o, si no quedan, al
    // botón del estado vacío.
    afterNextRender(
      () => {
        // Si ya falló, la tarjeta volvió y el foco es suyo.
        if (this.favoritos.fallo()) return;
        const raiz = this.host.nativeElement;
        const estrellas = raiz.querySelectorAll<HTMLElement>('li .estrella');
        const destino =
          estrellas[Math.min(posicion, estrellas.length - 1)] ??
          raiz.querySelector<HTMLElement>('app-estado-panel button');
        destino?.focus();
      },
      { injector: this.injector },
    );
  }

  // El aviso de una carga fallida desaparece con su botón enfocado: el foco pasa al
  // encabezado.
  protected reintentarFavoritos(): void {
    this.favoritos.reintentarCarga();
    this.titulo().nativeElement.focus();
  }

  protected reintentarDatos(): void {
    this.datos.reintentar();
    this.titulo().nativeElement.focus();
  }

  protected reintentar(fallo: CambioFallido): void {
    void this.favoritos.reintentarCambio();
    this.volverALaEstrella(fallo);
  }

  protected cerrarAviso(fallo: CambioFallido): void {
    this.favoritos.cerrarFallo();
    this.volverALaEstrella(fallo);
  }

  protected irARecomendacion(): void {
    void this.router.navigate(['/recomendacion'], {
      queryParamsHandling: 'preserve',
      state: { enfocarPanel: true },
    });
  }

  private volverALaEstrella({ favorito }: CambioFallido): void {
    afterNextRender(() => enfocarEstrella(this.host.nativeElement, favorito.siteId), {
      injector: this.injector,
    });
  }
}
