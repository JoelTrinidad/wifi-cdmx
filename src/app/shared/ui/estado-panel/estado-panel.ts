import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export type TipoEstado =
  | 'vacio'
  | 'error-datos'
  | 'error-mapa'
  | 'sin-eleccion'
  | 'denegada'
  | 'sin-ubicacion'
  | 'sin-cercanos'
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
  /** Como aviso, ofrece además «Cerrar». */
  cerrable?: boolean;
}

const SIN_CONEXION = 'Revisa tu conexión y vuelve a intentarlo.';
const OTRO_ORIGEN = 'Elige una alcaldía y mediremos las distancias desde su centro.';

const ESTADOS: Record<TipoEstado, Estado> = {
  'sin-favoritos': {
    rol: 'status',
    titulo: 'Aún no tienes favoritos',
    texto: 'Toca la estrella de un sitio en Recomendación para guardarlo aquí.',
    accion: 'Ir a recomendación',
  },
  'error-favoritos': {
    rol: 'alert',
    titulo: 'No pudimos cargar tus favoritos',
    texto: SIN_CONEXION,
    accion: 'Reintentar',
  },
  'error-guardar': {
    rol: 'alert',
    titulo: 'No pudimos guardar el favorito',
    texto: SIN_CONEXION,
    accion: 'Reintentar',
    cerrable: true,
  },
  'error-quitar': {
    rol: 'alert',
    titulo: 'No pudimos quitar el favorito',
    texto: SIN_CONEXION,
    accion: 'Reintentar',
    cerrable: true,
  },
  'sin-eleccion': {
    rol: 'status',
    titulo: 'Elige desde dónde buscar',
    texto: 'Usa tu ubicación o elige una alcaldía para ver los sitios más cercanos.',
    accion: 'Ver toda la ciudad',
  },
  denegada: {
    rol: 'alert',
    titulo: 'No tenemos permiso para usar tu ubicación',
    texto: `${OTRO_ORIGEN} Para usar tu ubicación, activa el permiso en el navegador.`,
    accion: '',
  },
  'sin-ubicacion': {
    rol: 'alert',
    titulo: 'No pudimos obtener tu ubicación',
    texto: OTRO_ORIGEN,
    accion: 'Reintentar',
  },
  'sin-cercanos': {
    rol: 'status',
    titulo: 'No hay sitios cerca de tu ubicación',
    texto: 'Elige una alcaldía para ver los sitios desde su centro.',
    accion: '',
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
    texto: SIN_CONEXION,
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
  host: { '[class.aviso]': "variante() === 'aviso'" },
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
