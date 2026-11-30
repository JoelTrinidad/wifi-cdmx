import { TestBed } from '@angular/core/testing';
import { DatosResumen } from './datos-resumen';

async function crear() {
  const fixture = TestBed.createComponent(DatosResumen);
  fixture.componentRef.setInput('sitios', 27486);
  fixture.componentRef.setInput('alcaldias', 16);
  fixture.componentRef.setInput('fecha', '2025-09-08');
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('DatosResumen', () => {
  it('muestra sitios y alcaldías con formato de México', async () => {
    const raiz = await crear();

    const datos = [...raiz.querySelectorAll('li')].map((li) => li.textContent?.trim());
    expect(datos.slice(0, 2)).toEqual(['27,486 sitios', '16 alcaldías']);
  });

  it('muestra la fecha de los datos sin correrla por la zona horaria', async () => {
    const raiz = await crear();
    const fecha = new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date('2025-09-08'));

    const dato = raiz.querySelectorAll('li')[2];
    expect(dato?.textContent?.trim()).toBe(`Datos del ${fecha}`);
    expect(dato?.querySelector('time')?.getAttribute('datetime')).toBe('2025-09-08');
  });

  it('atribuye los datos con enlaces al conjunto y a la licencia', async () => {
    const raiz = await crear();

    const credito = raiz.querySelector('p');
    expect(credito?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Datos: ADIP · CC BY 4.0 · modificados',
    );
    expect([...(credito?.querySelectorAll('a') ?? [])].map((a) => a.href)).toEqual([
      'https://datos.cdmx.gob.mx/en/dataset/puntos-de-acceso-wifi-en-la-cdmx',
      'https://creativecommons.org/licenses/by/4.0/deed.es',
    ]);
  });
});
