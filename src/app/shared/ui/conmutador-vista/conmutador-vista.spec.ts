import { TestBed } from '@angular/core/testing';
import type { VistaMovil } from '../../../core/vista/vista.store';
import { ConmutadorVista } from './conmutador-vista';

async function crear(vista: VistaMovil) {
  const fixture = TestBed.createComponent(ConmutadorVista);
  fixture.componentRef.setInput('vista', vista);
  const cambios: VistaMovil[] = [];
  fixture.componentInstance.cambio.subscribe((nueva) => cambios.push(nueva));
  await fixture.whenStable();
  const botones = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
  return { botones, cambios };
}

describe('ConmutadorVista', () => {
  it('marca como pulsada la vista actual', async () => {
    const { botones } = await crear('lista');

    expect(botones.map((b) => b.textContent?.trim())).toEqual(['Ver mapa', 'Ver lista']);
    expect(botones.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
  });

  it('pide la vista del botón pulsado', async () => {
    const { botones, cambios } = await crear('lista');

    botones[0]?.click();
    botones[1]?.click();

    expect(cambios).toEqual(['mapa', 'lista']);
  });
});
