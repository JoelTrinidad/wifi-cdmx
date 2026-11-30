import { TestBed } from '@angular/core/testing';
import { EstadoPanel, type TipoEstado } from './estado-panel';

async function crear(tipo: TipoEstado, conAccion = true) {
  const fixture = TestBed.createComponent(EstadoPanel);
  fixture.componentRef.setInput('tipo', tipo);
  fixture.componentRef.setInput('conAccion', conAccion);
  await fixture.whenStable();
  return { fixture, raiz: fixture.nativeElement as HTMLElement };
}

describe('EstadoPanel', () => {
  it.each([
    [
      'vacio',
      'status',
      'No hay sitios para mostrar',
      'Prueba con otra alcaldía o consulta toda la ciudad.',
      'Ver toda la ciudad',
    ],
    [
      'error-datos',
      'alert',
      'No pudimos cargar los datos',
      'Revisa tu conexión y vuelve a intentarlo.',
      'Reintentar',
    ],
    [
      'error-mapa',
      'alert',
      'No se pudo cargar el mapa',
      'La lista sigue funcionando: puedes revisar resultados y guardar favoritos.',
      'Reintentar mapa',
    ],
    [
      'sin-eleccion',
      'status',
      'Elige desde dónde buscar',
      'Usa tu ubicación o elige una alcaldía para ver los sitios más cercanos.',
      'Ver toda la ciudad',
    ],
    [
      'sin-ubicacion',
      'alert',
      'No pudimos obtener tu ubicación',
      'Elige una alcaldía y mediremos las distancias desde su centro.',
      'Reintentar',
    ],
    [
      'sin-favoritos',
      'status',
      'Aún no tienes favoritos',
      'Toca la estrella de un sitio en Recomendación para guardarlo aquí.',
      'Ir a recomendación',
    ],
    [
      'error-favoritos',
      'alert',
      'No pudimos cargar tus favoritos',
      'Revisa tu conexión y vuelve a intentarlo.',
      'Reintentar',
    ],
    [
      'error-guardar',
      'alert',
      'No pudimos guardar el favorito',
      'Revisa tu conexión y vuelve a intentarlo.',
      'Reintentar',
    ],
    [
      'error-quitar',
      'alert',
      'No pudimos quitar el favorito',
      'Revisa tu conexión y vuelve a intentarlo.',
      'Reintentar',
    ],
  ] as const)('muestra el estado %s con su rol y sus textos', async (tipo, rol, ...textos) => {
    const { raiz } = await crear(tipo);
    const [titulo, texto, accion] = textos;

    const caja = raiz.querySelector(`[role="${rol}"]`);
    expect(caja?.querySelector('h3')?.textContent?.trim()).toBe(titulo);
    expect(caja?.querySelector('p')?.textContent?.trim()).toBe(texto);
    expect(caja?.querySelector('button')?.textContent?.trim()).toBe(accion);
  });

  it.each([
    [
      'denegada',
      'alert',
      'No tenemos permiso para usar tu ubicación',
      'Elige una alcaldía y mediremos las distancias desde su centro. Para usar tu ubicación, activa el permiso en el navegador.',
    ],
    [
      'sin-cercanos',
      'status',
      'No hay sitios cerca de tu ubicación',
      'Elige una alcaldía para ver los sitios desde su centro.',
    ],
  ] as const)('muestra el estado %s sin acción', async (tipo, rol, titulo, texto) => {
    const { raiz } = await crear(tipo, false);

    const caja = raiz.querySelector(`[role="${rol}"]`);
    expect(caja?.querySelector('h3')?.textContent?.trim()).toBe(titulo);
    expect(caja?.querySelector('p')?.textContent?.trim()).toBe(texto);
  });

  it('emite la acción al pulsar el botón', async () => {
    const { fixture, raiz } = await crear('error-datos');
    const accion = vi.fn();
    fixture.componentInstance.accion.subscribe(accion);

    raiz.querySelector('button')?.click();

    expect(accion).toHaveBeenCalledOnce();
  });

  it('puede mostrarse sin botón', async () => {
    const { raiz } = await crear('vacio', false);

    expect(raiz.querySelector('h3')).not.toBeNull();
    expect(raiz.querySelector('button')).toBeNull();
  });

  it('un aviso de escritura se puede cerrar', async () => {
    const { fixture, raiz } = await crear('error-guardar');
    const cerrar = vi.fn();
    fixture.componentInstance.cerrar.subscribe(cerrar);
    fixture.componentRef.setInput('variante', 'aviso');
    await fixture.whenStable();

    const botones = [...raiz.querySelectorAll('button')];
    expect(botones.map((b) => b.textContent?.trim())).toEqual(['Reintentar', 'Cerrar']);
    botones[1]?.click();

    expect(raiz.classList).toContain('aviso');
    expect(cerrar).toHaveBeenCalledOnce();
  });

  it('los demás estados no se pueden cerrar', async () => {
    const { raiz } = await crear('error-favoritos');

    expect(raiz.querySelectorAll('button').length).toBe(1);
  });
});
