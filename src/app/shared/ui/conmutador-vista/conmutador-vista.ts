import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { VistaMovil } from '../../../core/vista/vista.store';

/** En móvil, elige entre el mapa y la lista. En escritorio se ven los dos. */
@Component({
  selector: 'app-conmutador-vista',
  templateUrl: './conmutador-vista.html',
  styleUrl: './conmutador-vista.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConmutadorVista {
  readonly vista = input.required<VistaMovil>();
  readonly cambio = output<VistaMovil>();
}
