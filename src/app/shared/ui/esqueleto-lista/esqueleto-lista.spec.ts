import { TestBed } from '@angular/core/testing';
import { EsqueletoLista } from './esqueleto-lista';

async function crear() {
  const fixture = TestBed.createComponent(EsqueletoLista);
  fixture.componentRef.setInput('texto', 'Cargando sitios…');
  fixture.componentRef.setInput('filas', 4);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('EsqueletoLista', () => {
  it('anuncia qué se está cargando', async () => {
    const raiz = await crear();

    expect(raiz.querySelector('[role="status"]')?.textContent?.trim()).toBe('Cargando sitios…');
  });

  it('dibuja las filas pedidas, marcadas como ocupadas y sin contenido que leer', async () => {
    const raiz = await crear();

    const lista = raiz.querySelector('[aria-busy="true"]');
    const filas = [...(lista?.children ?? [])];
    expect(filas.length).toBe(4);
    expect(filas.every((fila) => fila.getAttribute('aria-hidden') === 'true')).toBe(true);
  });
});
