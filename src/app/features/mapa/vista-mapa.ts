import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { alLlegarDesdeLaBusqueda } from '../../core/filtro/enfocar-busqueda';
import { FiltroStore } from '../../core/filtro/filtro.store';
import { UbicacionStore } from '../../core/ubicacion/ubicacion.store';
import { ALCALDIA_NAMES } from '../../core/wifi/wifi.model';
import { WifiStore } from '../../core/wifi/wifi.store';
import { BotonUbicacion } from '../../shared/ui/boton-ubicacion/boton-ubicacion';
import { DatosResumen } from '../../shared/ui/datos-resumen/datos-resumen';
import { EsqueletoLista } from '../../shared/ui/esqueleto-lista/esqueleto-lista';
import { EstadoPanel } from '../../shared/ui/estado-panel/estado-panel';
import { SelectorAlcaldia } from '../../shared/ui/selector-alcaldia/selector-alcaldia';

/**
 * Vista de inicio. En móvil el titular no cabe, así que se oculta visualmente y sigue
 * siendo el encabezado del panel para lectores de pantalla y el destino del foco.
 */
@Component({
  selector: 'app-vista-mapa',
  imports: [BotonUbicacion, DatosResumen, EsqueletoLista, EstadoPanel, SelectorAlcaldia],
  templateUrl: './vista-mapa.html',
  styleUrl: './vista-mapa.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaMapa {
  protected readonly datos = inject(WifiStore);
  protected readonly filtro = inject(FiltroStore);
  protected readonly ubicacion = inject(UbicacionStore);
  private readonly selector = viewChild(SelectorAlcaldia);
  private readonly boton = viewChild(BotonUbicacion);
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');

  protected readonly totalFiltrado = computed(() => {
    const total = this.filtro.visibles().length;
    const alcaldia = this.filtro.alcaldia();
    const lugar = alcaldia ? ALCALDIA_NAMES[alcaldia] : 'toda la ciudad';
    return `${total.toLocaleString('es-MX')} ${total === 1 ? 'sitio' : 'sitios'} en ${lugar}`;
  });

  constructor() {
    alLlegarDesdeLaBusqueda((control) => {
      if (control === 'ubicacion') this.boton()?.enfocar();
      else this.selector()?.enfocar();
    });
  }

  protected reintentar(): void {
    this.datos.reintentar();
    // El aviso desaparece con su botón enfocado.
    this.titulo().nativeElement.focus();
  }

  protected verTodaLaCiudad(): void {
    void this.filtro.quitar();
    // El botón desaparece al quitar el filtro; sin esto el foco se perdería.
    this.selector()?.enfocar();
  }
}
