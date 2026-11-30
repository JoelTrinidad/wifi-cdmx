import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { AlcaldiaId } from '../../../core/wifi/wifi.model';

export interface OpcionAlcaldia {
  alcaldia: AlcaldiaId;
  nombre: string;
}

/** Lista desplegable para elegir una alcaldía o toda la ciudad. */
@Component({
  selector: 'app-selector-alcaldia',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectorAlcaldia {
  readonly alcaldias = input.required<OpcionAlcaldia[]>();
  readonly valor = input.required<AlcaldiaId | null>();
  readonly cambio = output<AlcaldiaId | null>();
}
