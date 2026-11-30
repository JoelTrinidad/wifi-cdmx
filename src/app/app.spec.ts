import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { DATASET_DE_PRUEBA } from './core/wifi/wifi.fixtures';
import { WifiRepository } from './core/wifi/wifi.repository';
import { CREAR_MAPA } from './shared/ui/mapa/motor-mapa';
import { crearMotorFalso, type MotorFalso } from './shared/ui/mapa/motor-mapa.fixtures';

const ENFOCABLES = 'a[href], button, select, input, textarea, [tabindex]:not([tabindex="-1"])';

let fixture: ComponentFixture<App>;
let motor: MotorFalso;

async function crearApp(): Promise<HTMLElement> {
  motor = crearMotorFalso();
  TestBed.configureTestingModule({
    imports: [App],
    providers: [
      provideRouter([]),
      { provide: WifiRepository, useValue: { cargar: async () => DATASET_DE_PRUEBA } },
      { provide: CREAR_MAPA, useValue: motor.crear },
    ],
    deferBlockBehavior: DeferBlockBehavior.Manual,
  });
  fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('App (shell)', () => {
  it('muestra el nombre de la app como h1', async () => {
    const raiz = await crearApp();

    const h1 = raiz.querySelectorAll('h1');
    expect(h1.length).toBe(1);
    expect(h1[0].textContent?.trim()).toBe('Wi-Fi CDMX');
  });

  it('tiene «Saltar al panel» como primer elemento enfocable', async () => {
    const raiz = await crearApp();

    const primero = raiz.querySelector(ENFOCABLES);
    expect(primero?.textContent?.trim()).toBe('Saltar al panel');
  });

  it('al pulsar «Saltar al panel» enfoca el panel sin navegar', async () => {
    const raiz = await crearApp();
    const salto = raiz.querySelector<HTMLAnchorElement>(ENFOCABLES);
    const panel = raiz.querySelector<HTMLElement>('main#panel');

    const evento = new MouseEvent('click', { bubbles: true, cancelable: true });
    salto?.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(panel);
  });

  it('pone el router-outlet dentro del panel, enfocable por programa', async () => {
    const raiz = await crearApp();

    const panel = raiz.querySelector('main#panel');
    expect(panel?.getAttribute('tabindex')).toBe('-1');
    expect(panel?.querySelector('router-outlet')).not.toBeNull();
  });

  it('pone el área del mapa fuera del panel', async () => {
    const raiz = await crearApp();

    const area = raiz.querySelector('.area-mapa');
    expect(area).not.toBeNull();
    expect(area?.closest('main')).toBeNull();
  });

  it('carga el mapa en diferido y mientras tanto lo anuncia', async () => {
    const raiz = await crearApp();

    const estado = raiz.querySelector('.area-mapa [role="status"]');
    expect(estado?.textContent?.trim()).toBe('Cargando mapa…');
    expect(raiz.querySelector('app-mapa')).toBeNull();
  });

  it('entrega al mapa un punto por cada sitio', async () => {
    await crearApp();
    const [bloque] = await fixture.getDeferBlocks();

    await bloque?.render(DeferBlockState.Complete);
    await fixture.whenStable();

    expect(motor.mapas[0]?.mostrar.mock.calls.at(-1)?.[0].features.length).toBe(3);
  });

  it('con filtro entrega y encuadra solo los sitios de la alcaldía', async () => {
    await crearApp();
    await TestBed.inject(Router).navigateByUrl('/?alcaldia=coyoacan');
    const [bloque] = await fixture.getDeferBlocks();

    await bloque?.render(DeferBlockState.Complete);
    await fixture.whenStable();

    expect(motor.mapas[0]?.mostrar.mock.calls.at(-1)?.[0].features.length).toBe(1);
    expect(motor.mapas[0]?.encuadrar).toHaveBeenLastCalledWith([-99.16, 19.35, -99.16, 19.35]);
  });

  it('incluye la barra superior y la navegación inferior', async () => {
    const raiz = await crearApp();

    expect(raiz.querySelector('app-barra-superior')).not.toBeNull();
    expect(raiz.querySelector('app-nav-inferior')).not.toBeNull();
  });
});
