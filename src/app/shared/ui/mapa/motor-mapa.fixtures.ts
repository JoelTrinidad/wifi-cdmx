import { vi } from 'vitest';
import type { CrearMapa, MapaActivo } from './motor-mapa';

// Motor de mapa para las pruebas: jsdom no tiene WebGL.

function crearMapaFalso() {
  return {
    mostrar: vi.fn<MapaActivo['mostrar']>(),
    encuadrar: vi.fn<MapaActivo['encuadrar']>(),
    senalar: vi.fn<MapaActivo['senalar']>(),
    destruir: vi.fn<MapaActivo['destruir']>(),
  };
}

/** `enEspera` retiene la creación hasta llamar a `completar`; `rechaza` la hace fallar. */
export function crearMotorFalso(opciones: { enEspera?: boolean; rechaza?: boolean } = {}) {
  const mapas: ReturnType<typeof crearMapaFalso>[] = [];
  const pendientes: (() => void)[] = [];

  const crear = vi.fn<CrearMapa>(() => {
    if (opciones.rechaza) return Promise.reject(new Error('sin WebGL'));
    const mapa = crearMapaFalso();
    mapas.push(mapa);
    if (!opciones.enEspera) return Promise.resolve(mapa);
    return new Promise((resolver) => pendientes.push(() => resolver(mapa)));
  });

  return {
    crear,
    mapas,
    async completar(): Promise<void> {
      pendientes.splice(0).forEach((resolver) => resolver());
      await Promise.resolve();
    },
  };
}

export type MotorFalso = ReturnType<typeof crearMotorFalso>;
