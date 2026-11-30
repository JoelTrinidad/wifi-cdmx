import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { EstadoUbicacion } from '../../../core/ubicacion/ubicacion.store';
import { EstadoPanel, type TipoEstado } from '../estado-panel/estado-panel';

/** Botón para usar la ubicación, con el aviso de por qué no se pudo obtener. */
@Component({
  selector: 'app-boton-ubicacion',
  imports: [EstadoPanel],
  templateUrl: './boton-ubicacion.html',
  styleUrl: './boton-ubicacion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BotonUbicacion {
  readonly estado = input.required<EstadoUbicacion>();
  /** Si el navegador puede dar la ubicación. */
  readonly disponible = input.required<boolean>();
  readonly usar = output<void>();

  private readonly boton = viewChild.required<ElementRef<HTMLButtonElement>>('boton');
  private readonly aviso = viewChild(EstadoPanel, { read: ElementRef<HTMLElement> });
  protected readonly buscando = computed(() => this.estado() === 'buscando');
  protected readonly error = computed<TipoEstado | null>(() => {
    switch (this.estado()) {
      case 'denegada':
        return 'denegada';
      case 'no-disponible':
        return 'sin-ubicacion';
      default:
        return null;
    }
  });

  constructor() {
    // En móvil el panel es bajo y el aviso puede quedar fuera de la parte visible.
    afterRenderEffect(() => this.aviso()?.nativeElement.scrollIntoView?.({ block: 'nearest' }));
  }

  enfocar(): void {
    this.boton().nativeElement.focus();
  }

  protected pulsar(): void {
    // Con `aria-disabled` el botón sigue enfocable, así que la pulsación se descarta aquí.
    if (!this.buscando()) this.usar.emit();
  }

  protected reintentar(): void {
    // El aviso desaparece con su botón enfocado.
    this.enfocar();
    this.usar.emit();
  }
}
