import { ChangeDetectionStrategy, Component, ElementRef, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BarraSuperior } from './shared/ui/barra-superior/barra-superior';
import { NavInferior } from './shared/ui/nav-inferior/nav-inferior';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BarraSuperior, NavInferior],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  /**
   * Con `<base href="/">`, un `href="#panel"` simple navegaría a `/#panel`, así que
   * el enlace se resuelve aquí: cancela la navegación y mueve el foco al panel.
   */
  protected saltarAlPanel(evento: Event): void {
    evento.preventDefault();
    this.panel().nativeElement.focus();
  }
}
