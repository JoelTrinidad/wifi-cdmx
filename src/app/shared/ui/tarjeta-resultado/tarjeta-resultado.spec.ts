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

  describe('estrella', () => {
    const estrella = (raiz: HTMLElement) => raiz.querySelector<HTMLButtonElement>('.estrella');

    it('nombra el favorito con el número del resultado y dice si está guardado', async () => {
      const { fixture, raiz } = await crear({ favoritoListo: true });
      expect(estrella(raiz)?.getAttribute('aria-label')).toBe(
        'Favorito: Pilares y Poste C5 · Iztapalapa, resultado 2',
      );
      expect(estrella(raiz)?.getAttribute('aria-pressed')).toBe('false');

      fixture.componentRef.setInput('favorito', true);
      await fixture.whenStable();

      expect(estrella(raiz)?.getAttribute('aria-pressed')).toBe('true');
    });

    it('pide alternar el favorito sin seleccionar el sitio', async () => {
      const { fixture, raiz } = await crear({ favoritoListo: true });
      const alternar = vi.fn();
      const seleccionar = vi.fn();
      fixture.componentInstance.alternarFavorito.subscribe(alternar);
      fixture.componentInstance.seleccionar.subscribe(seleccionar);

      estrella(raiz)?.click();

      expect(alternar).toHaveBeenCalledOnce();
      expect(seleccionar).not.toHaveBeenCalled();
    });

    it.each([
      [false, 'Cargando favoritos…'],
      [true, 'No pudimos cargar tus favoritos'],
    ])('sin favoritos cargados no emite y explica por qué', async (favoritosFallaron, titulo) => {
      const { fixture, raiz } = await crear({ favoritosFallaron });
      const alternar = vi.fn();
      fixture.componentInstance.alternarFavorito.subscribe(alternar);

      estrella(raiz)?.click();

      expect(estrella(raiz)?.getAttribute('aria-disabled')).toBe('true');
      expect(estrella(raiz)?.getAttribute('title')).toBe(titulo);
      expect(alternar).not.toHaveBeenCalled();
    });
  });

  describe('modo favorito', () => {
    const FAVORITO = {
      modo: 'favorito',
      resultado: null,
      sitio: RESULTADO.sitio,
      distancia: '180 m al noreste',
      favorito: true,
      favoritoListo: true,
    };
    const nombres = (raiz: HTMLElement) =>
      [...raiz.querySelectorAll('button')].map(
        (b) => b.getAttribute('aria-label') ?? b.textContent?.replace(/\s+/g, ' ').trim(),
      );

    it('muestra número, sitio y distancia, sin puntuación', async () => {
      const { raiz } = await crear(FAVORITO);
      const texto = raiz.textContent?.replace(/\s+/g, ' ');

      expect(texto).toContain('180 m al noreste');
      expect(texto).toContain('3 puntos de acceso en el sitio');
      expect(texto).not.toContain('Puntuación');
      expect(nombres(raiz)).toEqual([
        'Número 2: Pilares y Poste C5 · Iztapalapa',
        'Favorito: Pilares y Poste C5 · Iztapalapa, número 2',
      ]);
    });

    it('sin origen no muestra distancia', async () => {
      const { raiz } = await crear({ ...FAVORITO, distancia: null });

      expect(raiz.textContent).toContain('3 puntos de acceso en el sitio');
      expect(raiz.textContent).not.toContain('al noreste');
    });

    it('un sitio que ya no está en los datos solo se puede quitar', async () => {
      const { raiz } = await crear({
        ...FAVORITO,
        sitio: null,
        alcaldia: 'iztapalapa',
        numero: null,
        distancia: null,
      });

      expect(raiz.querySelector('h4')?.textContent?.trim()).toBe('Iztapalapa');
      expect(raiz.textContent).toContain('Este sitio ya no aparece en los datos');
      expect(raiz.querySelector('.numero')).toBeNull();
      expect(nombres(raiz)).toEqual(['Favorito: Iztapalapa']);
    });
  });
});
