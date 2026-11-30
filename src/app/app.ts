import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { BarraSuperior } from './shared/ui/barra-superior/barra-superior';
import { NavInferior } from './shared/ui/nav-inferior/nav-inferior';

/**
 * Shell de la app: salto al panel, barra, panel con la vista de cada ruta, área del mapa
 * y navegación inferior. Al cambiar de sección desde la navegación, lleva el foco al
 * encabezado de la vista nueva.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BarraSuperior, NavInferior],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  constructor() {
    // Solo las navegaciones de la barra y de la navegación inferior llevan la marca
    // enfocarPanel. Así, al cambiar de sección el foco va al encabezado de la vista
    // nueva, y la carga inicial o las navegaciones por código no lo mueven.
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const estado = this.router.lastSuccessfulNavigation()?.extras.state;
        if (estado?.['enfocarPanel'] === true) {
          afterNextRender(() => this.enfocarEncabezado(), { injector: this.injector });
        }
      });
  }

  /**
   * Con `<base href="/">`, un `href="#panel"` simple navegaría a `/#panel`, así que
   * el enlace se resuelve aquí: cancela la navegación y mueve el foco al panel.
   */
  protected saltarAlPanel(evento: Event): void {
    evento.preventDefault();
    this.panel().nativeElement.focus();
  }

  /** Si la vista no tiene `h2`, el foco se queda donde estaba en lugar de perderse. */
  private enfocarEncabezado(): void {
    this.panel().nativeElement.querySelector<HTMLElement>('h2')?.focus();
  }
}
