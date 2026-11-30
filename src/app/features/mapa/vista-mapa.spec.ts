import { TestBed } from '@angular/core/testing';
import type { WifiDataset } from '../../core/wifi/wifi-dataset';
import { DATASET_DE_PRUEBA } from '../../core/wifi/wifi.fixtures';
import { WifiRepository } from '../../core/wifi/wifi.repository';
import { VistaMapa } from './vista-mapa';

function crear(cargar: () => Promise<WifiDataset>) {
  const repositorio = { cargar: vi.fn(cargar) };
  TestBed.configureTestingModule({
    providers: [{ provide: WifiRepository, useValue: repositorio }],
  });
  const fixture = TestBed.createComponent(VistaMapa);
  fixture.detectChanges();
  return { fixture, raiz: fixture.nativeElement as HTMLElement, repositorio };
}

describe('VistaMapa', () => {
  it('muestra el esqueleto mientras carga, con el encabezado ya visible', () => {
    const { raiz } = crear(() => new Promise(() => undefined));

    expect(raiz.querySelector('h2')).not.toBeNull();
    expect(raiz.querySelector('app-esqueleto-lista')?.textContent).toContain('Cargando sitios…');
  });

  it('con datos muestra el resumen y los sitios por alcaldía', async () => {
    const { fixture, raiz } = crear(async () => DATASET_DE_PRUEBA);

    await fixture.whenStable();

    expect(raiz.querySelector('app-datos-resumen')?.textContent).toContain('3 sitios');
    const filas = [...raiz.querySelectorAll('.conteos li')].map((li) =>
      li.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(filas).toEqual(['Coyoacán 1', 'Iztapalapa 2']);
    expect(raiz.querySelector('app-esqueleto-lista')).toBeNull();
  });

  it('sin sitios muestra el estado vacío', async () => {
    const { fixture, raiz } = crear(async () => ({ ...DATASET_DE_PRUEBA, sites: [] }));

    await fixture.whenStable();

    expect(raiz.querySelector('app-estado-panel')?.textContent).toContain(
      'No hay sitios para mostrar',
    );
  });

  it('si la carga falla permite reintentar', async () => {
    let intentos = 0;
    const { fixture, raiz, repositorio } = crear(async () => {
      if (++intentos === 1) throw new Error('sin red');
      return DATASET_DE_PRUEBA;
    });
    await fixture.whenStable();
    expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos cargar los datos',
    );

    raiz.querySelector<HTMLButtonElement>('app-estado-panel button')?.click();
    await fixture.whenStable();

    expect(repositorio.cargar).toHaveBeenCalledTimes(2);
    expect(raiz.querySelector('app-datos-resumen')).not.toBeNull();
  });
});
