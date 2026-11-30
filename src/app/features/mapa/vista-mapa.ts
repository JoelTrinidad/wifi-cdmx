import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { alLlegarDesdeLaBusqueda } from '../../core/filtro/enfocar-busqueda';
import { FiltroStore } from '../../core/filtro/filtro.store';
import { ALCALDIA_NAMES } from '../../core/wifi/wifi.model';
import { WifiStore } from '../../core/wifi/wifi.store';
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
  imports: [DatosResumen, EsqueletoLista, EstadoPanel, SelectorAlcaldia],
  templateUrl: './vista-mapa.html',
  styleUrl: './vista-mapa.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaMapa {
  protected readonly datos = inject(WifiStore);
  protected readonly filtro = inject(FiltroStore);
  private readonly selector = viewChild(SelectorAlcaldia);

  protected readonly totalFiltrado = computed(() => {
    const total = this.filtro.visibles().length;
    const alcaldia = this.filtro.alcaldia();
    const lugar = alcaldia ? ALCALDIA_NAMES[alcaldia] : 'toda la ciudad';
    return `${total.toLocaleString('es-MX')} ${total === 1 ? 'sitio' : 'sitios'} en ${lugar}`;
  });

  constructor() {
    alLlegarDesdeLaBusqueda(() => this.selector()?.enfocar());
  }

  protected verTodaLaCiudad(): void {
    void this.filtro.elegir(null);
    // El botón desaparece al quitar el filtro; sin esto el foco se perdería.
    this.selector()?.enfocar();
  }
}
