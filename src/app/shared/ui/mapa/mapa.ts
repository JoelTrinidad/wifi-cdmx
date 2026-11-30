import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Limites, PuntosGeoJson } from '../../../core/wifi/geojson';

/** Mapa con los puntos agrupados. */
@Component({
  selector: 'app-mapa',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Mapa {
  readonly puntos = input.required<PuntosGeoJson>();
  readonly limites = input.required<Limites | null>();
}
