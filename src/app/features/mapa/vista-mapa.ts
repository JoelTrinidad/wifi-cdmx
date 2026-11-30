import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Vista de inicio. En móvil el titular no cabe, así que se oculta visualmente y sigue
 * siendo el encabezado del panel para lectores de pantalla y el destino del foco.
 */
@Component({
  selector: 'app-vista-mapa',
  templateUrl: './vista-mapa.html',
  styleUrl: './vista-mapa.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaMapa {}
