import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export type TipoEstado =
  | 'vacio'
  | 'error-datos'
  | 'error-mapa'
  | 'sin-eleccion'
  | 'sin-favoritos'
  | 'error-favoritos'
  | 'error-guardar'
  | 'error-quitar';

interface Estado {
  /** `alert` interrumpe al lector de pantalla; solo lo usan los errores. */
  rol: 'status' | 'alert';
  titulo: string;
  texto: string;
  accion: string;
}

const SIN_TEXTOS: Estado = { rol: 'status', titulo: '', texto: '', accion: '' };

const ESTADOS: Record<TipoEstado, Estado> = {
  'sin-favoritos': SIN_TEXTOS,
  'error-favoritos': SIN_TEXTOS,
  'error-guardar': SIN_TEXTOS,
  'error-quitar': SIN_TEXTOS,
  'sin-eleccion': {
    rol: 'status',
    titulo: 'Elige desde dónde buscar',
    texto: 'Elige una alcaldía para ver los sitios más cercanos a su centro.',
    accion: 'Ver toda la ciudad',
  },
  vacio: {
    rol: 'status',
    titulo: 'No hay sitios para mostrar',
    texto: 'Prueba con otra alcaldía o consulta toda la ciudad.',
    accion: 'Ver toda la ciudad',
  },
  'error-datos': {
    rol: 'alert',
    titulo: 'No pudimos cargar los datos',
    texto: 'Revisa tu conexión y vuelve a intentarlo.',
    accion: 'Reintentar',
  },
  'error-mapa': {
    rol: 'alert',
    titulo: 'No se pudo cargar el mapa',
    texto: 'La lista sigue funcionando: puedes revisar resultados y guardar favoritos.',
    accion: 'Reintentar mapa',
  },
};

/** Mensaje de un estado sin contenido, con una acción opcional. */
@Component({
  selector: 'app-estado-panel',
  templateUrl: './estado-panel.html',
  styleUrl: './estado-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstadoPanel {
  readonly tipo = input.required<TipoEstado>();
  readonly conAccion = input(true);
  /** El aviso acompaña al contenido en lugar de sustituirlo. */
  readonly variante = input<'bloque' | 'aviso'>('bloque');
  readonly accion = output<void>();
  readonly cerrar = output<void>();

  protected readonly estado = computed(() => ESTADOS[this.tipo()]);
}
