import { TestBed } from '@angular/core/testing';
import type { EstadoUbicacion } from '../../../core/ubicacion/ubicacion.store';
import { BotonUbicacion } from './boton-ubicacion';

async function crear(estado: EstadoUbicacion, disponible = true) {
  const fixture = TestBed.createComponent(BotonUbicacion);
  fixture.componentRef.setInput('estado', estado);
  fixture.componentRef.setInput('disponible', disponible);
  const raiz = fixture.nativeElement as HTMLElement;
  document.body.append(raiz);
  const usar = vi.fn();
  fixture.componentInstance.usar.subscribe(usar);
  await fixture.whenStable();
  const botones = () => [...raiz.querySelectorAll('button')];
  return { fixture, raiz, usar, botones };
}

const aviso = (raiz: HTMLElement) => raiz.querySelector('[role="alert"]');

describe('BotonUbicacion', () => {
  afterEach(() => document.body.replaceChildren());

  it('ofrece usar la ubicación', async () => {
    const { raiz, usar, botones } = await crear('sin-pedir');
    expect(botones().map((b) => b.textContent?.trim())).toEqual(['Usar mi ubicación']);

    botones()[0]?.click();

    expect(usar).toHaveBeenCalledOnce();
    expect(aviso(raiz)).toBeNull();
  });

  it('mientras busca lo anuncia y no vuelve a pedirla, sin perder el foco', async () => {
    const { raiz, usar, botones } = await crear('buscando');
    const boton = botones()[0];

    boton?.click();

    expect(boton?.textContent?.trim()).toBe('Buscando tu ubicación…');
    expect(boton?.getAttribute('aria-disabled')).toBe('true');
    expect(boton?.disabled).toBe(false);
    expect(raiz.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Buscando tu ubicación…',
    );
    expect(usar).not.toHaveBeenCalled();
  });

  it('sin permiso explica qué hacer, sin ofrecer reintentar', async () => {
    const { raiz, botones } = await crear('denegada');

    expect(aviso(raiz)?.textContent).toContain('No tenemos permiso para usar tu ubicación');
    expect(botones().length).toBe(1);
  });

  it('desplaza el aviso a la vista, que en móvil puede quedar fuera', async () => {
    const desplazados: string[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      desplazados.push(this.localName);
    };

    await crear('denegada');

    expect(desplazados).toContain('app-estado-panel');
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  it('si no se pudo obtener, «Reintentar» la pide y deja el foco en el botón', async () => {
    const { raiz, usar, botones } = await crear('no-disponible');
    expect(aviso(raiz)?.textContent).toContain('No pudimos obtener tu ubicación');

    botones()[1]?.click();

    expect(botones()[1]?.textContent?.trim()).toBe('Reintentar');
    expect(usar).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(botones()[0]);
  });

  it('sin soporte del navegador no ofrece reintentar', async () => {
    const { raiz, botones } = await crear('no-disponible', false);

    expect(aviso(raiz)).not.toBeNull();
    expect(botones().length).toBe(1);
  });
});
