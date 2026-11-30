import { TestBed } from '@angular/core/testing';
import { Paginador } from './paginador';

async function crear(pagina: number, total: number) {
  const fixture = TestBed.createComponent(Paginador);
  fixture.componentRef.setInput('pagina', pagina);
  fixture.componentRef.setInput('total', total);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const cambio = vi.fn();
  fixture.componentInstance.cambio.subscribe(cambio);
  const [anterior, siguiente] = [...raiz.querySelectorAll('button')];
  return { raiz, cambio, anterior, siguiente };
}

describe('Paginador', () => {
  it('es una navegación con nombre que dice la página', async () => {
    const { raiz } = await crear(1, 4);

    expect(raiz.querySelector('nav')?.getAttribute('aria-label')).toBe('Paginación');
    expect(raiz.textContent).toContain('Página 1 de 4');
  });

  it('pide la página anterior o la siguiente', async () => {
    const { cambio, anterior, siguiente } = await crear(2, 4);

    anterior?.click();
    siguiente?.click();

    expect(cambio.mock.calls).toEqual([[1], [3]]);
  });

  it('en los extremos desactiva el botón sin quitarle el foco', async () => {
    const { cambio, anterior, siguiente } = await crear(1, 1);

    anterior?.click();
    siguiente?.click();

    expect(anterior?.getAttribute('aria-disabled')).toBe('true');
    expect(siguiente?.getAttribute('aria-disabled')).toBe('true');
    expect(anterior?.disabled).toBe(false);
    expect(cambio).not.toHaveBeenCalled();
  });
});
