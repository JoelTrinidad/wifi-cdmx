import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { AlcaldiaId } from '../../../core/wifi/wifi.model';

export interface OpcionAlcaldia {
  alcaldia: AlcaldiaId;
  nombre: string;
}

let instancias = 0;

/** Lista desplegable para elegir una alcaldía o toda la ciudad. */
@Component({
  selector: 'app-selector-alcaldia',
  templateUrl: './selector-alcaldia.html',
  styleUrl: './selector-alcaldia.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectorAlcaldia {
  readonly alcaldias = input.required<OpcionAlcaldia[]>();
  readonly valor = input.required<AlcaldiaId | null>();
  /** Aviso bajo el control sobre lo que pasa al elegir. */
  readonly pista = input<string>();
  readonly cambio = output<AlcaldiaId | null>();

  protected readonly id = `selector-alcaldia-${++instancias}`;
  private readonly control = viewChild.required<ElementRef<HTMLSelectElement>>('control');

  enfocar(): void {
    this.control().nativeElement.focus();
  }

  protected elegir(valor: string): void {
    const opcion = this.alcaldias().find(({ alcaldia }) => alcaldia === valor);
    this.cambio.emit(opcion?.alcaldia ?? null);
  }
}
