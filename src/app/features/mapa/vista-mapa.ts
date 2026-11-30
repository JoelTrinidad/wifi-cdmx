import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WifiStore } from '../../core/wifi/wifi.store';
import { DatosResumen } from '../../shared/ui/datos-resumen/datos-resumen';
import { EsqueletoLista } from '../../shared/ui/esqueleto-lista/esqueleto-lista';
import { EstadoPanel } from '../../shared/ui/estado-panel/estado-panel';

/**
 * Vista de inicio. En móvil el titular no cabe, así que se oculta visualmente y sigue
 * siendo el encabezado del panel para lectores de pantalla y el destino del foco.
 */
@Component({
  selector: 'app-vista-mapa',
  imports: [DatosResumen, EsqueletoLista, EstadoPanel],
  templateUrl: './vista-mapa.html',
  styleUrl: './vista-mapa.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaMapa {
  protected readonly datos = inject(WifiStore);
}
