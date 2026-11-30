import { TestBed } from '@angular/core/testing';
import type { AlcaldiaId } from '../../../core/wifi/wifi.model';
import { SelectorAlcaldia } from './selector-alcaldia';

async function crear(valor: AlcaldiaId | null = null) {
  const fixture = TestBed.createComponent(SelectorAlcaldia);
  fixture.componentRef.setInput('alcaldias', [
    { alcaldia: 'coyoacan', nombre: 'Coyoacán' },
    { alcaldia: 'iztapalapa', nombre: 'Iztapalapa' },
  ]);
  fixture.componentRef.setInput('valor', valor);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  return { fixture, raiz, select: raiz.querySelector('select') };
}

function elegir(select: HTMLSelectElement | null, valor: string): void {
  if (!select) return;
  select.value = valor;
  select.dispatchEvent(new Event('change'));
}

describe('SelectorAlcaldia', () => {
  it('tiene una etiqueta visible ligada al control', async () => {
    const { raiz, select } = await crear();

    const etiqueta = raiz.querySelector('label');
    expect(etiqueta?.textContent?.trim()).toBe('Alcaldía');
    expect(select?.id).toBeTruthy();
    expect(etiqueta?.htmlFor).toBe(select?.id);
  });

  it('ofrece toda la ciudad y cada alcaldía', async () => {
    const { select } = await crear();

    expect([...(select?.options ?? [])].map((opcion) => opcion.textContent?.trim())).toEqual([
      'Todas las alcaldías',
      'Coyoacán',
      'Iztapalapa',
    ]);
  });

  it('muestra seleccionado el valor recibido', async () => {
    const { select } = await crear('iztapalapa');

    expect(select?.value).toBe('iztapalapa');
  });

  it('emite la alcaldía elegida, o null para toda la ciudad', async () => {
    const { fixture, select } = await crear();
    const cambio = vi.fn();
    fixture.componentInstance.cambio.subscribe(cambio);

    elegir(select, 'coyoacan');
    elegir(select, '');

    expect(cambio.mock.calls).toEqual([['coyoacan'], [null]]);
  });

  it('liga una pista visible al control', async () => {
    const { fixture, raiz, select } = await crear();
    expect(select?.hasAttribute('aria-describedby')).toBe(false);

    fixture.componentRef.setInput('pista', 'Al elegir verás los sitios recomendados.');
    await fixture.whenStable();

    const id = select?.getAttribute('aria-describedby');
    expect(raiz.querySelector(`#${id}`)?.textContent?.trim()).toBe(
      'Al elegir verás los sitios recomendados.',
    );
  });
});
