import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

const ENFOCABLES = 'a[href], button, select, input, textarea, [tabindex]:not([tabindex="-1"])';

async function crearApp(): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [App],
    providers: [provideRouter([])],
  });
  const fixture = TestBed.createComponent(App);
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

  it('reserva el área del mapa fuera del panel y oculta a lectores de pantalla', async () => {
    const raiz = await crearApp();

    const area = raiz.querySelector('.area-mapa');
    expect(area).not.toBeNull();
    expect(area?.closest('main')).toBeNull();
    expect(area?.getAttribute('aria-hidden')).toBe('true');
  });

  it('incluye la barra superior y la navegación inferior', async () => {
    const raiz = await crearApp();

    expect(raiz.querySelector('app-barra-superior')).not.toBeNull();
    expect(raiz.querySelector('app-nav-inferior')).not.toBeNull();
  });
});
