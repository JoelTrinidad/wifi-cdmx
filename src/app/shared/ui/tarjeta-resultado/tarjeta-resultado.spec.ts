import { TestBed } from '@angular/core/testing';
import type { Recomendacion } from '../../../core/recomendacion/recomendacion.model';
import { DATASET_DE_PRUEBA } from '../../../core/wifi/wifi.fixtures';
import { TarjetaResultado } from './tarjeta-resultado';

const RESULTADO: Recomendacion = {
  sitio: DATASET_DE_PRUEBA.sites[1]!,
  distanciaM: 183,
  rumbo: 'ne',
  puntosCercanos: 1,
  puntuacion: 82,
  razon: 'Muy cerca, con pocos puntos alrededor.',
};

async function crear(entradas: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(TarjetaResultado);
  const todas = { resultado: RESULTADO, numero: 2, ...entradas };
  for (const [nombre, valor] of Object.entries(todas)) {
    fixture.componentRef.setInput(nombre, valor);
  }
  await fixture.whenStable();
  return { fixture, raiz: fixture.nativeElement as HTMLElement };
}

describe('TarjetaResultado', () => {
  it('muestra nombre, distancia, puntuación, puntos y razón', async () => {
    const { raiz } = await crear();
    const texto = raiz.textContent?.replace(/\s+/g, ' ');

    expect(texto).toContain('Pilares y Poste C5 · Iztapalapa');
    expect(texto).toContain('180 m al noreste');
    expect(texto).toContain('Puntuación 82/100');
    expect(texto).toContain('3 puntos de acceso en el sitio');
    expect(texto).toContain('1 punto a menos de 250 m');
    expect(texto).toContain('Muy cerca, con pocos puntos alrededor.');
  });

  it('selecciona desde un botón que incluye el número', async () => {
    const { fixture, raiz } = await crear();
    const seleccionar = vi.fn();
    fixture.componentInstance.seleccionar.subscribe(seleccionar);

    const boton = raiz.querySelector('button');
    boton?.click();

    expect(boton?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Resultado 2: Pilares y Poste C5 · Iztapalapa',
    );
    expect(boton?.getAttribute('aria-pressed')).toBe('false');
    expect(seleccionar).toHaveBeenCalledOnce();
  });

  it('indica con texto si es el recomendado o está seleccionado', async () => {
    const { fixture, raiz } = await crear();
    expect(raiz.textContent).not.toContain('Recomendado');
    expect(raiz.textContent).not.toContain('Seleccionado');

    fixture.componentRef.setInput('recomendado', true);
    fixture.componentRef.setInput('seleccionado', true);
    await fixture.whenStable();

    expect(raiz.textContent).toContain('Recomendado');
    expect(raiz.textContent).toContain('Seleccionado');
    expect(raiz.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');
  });
});
