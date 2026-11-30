import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SECCIONES } from '../secciones';

/** Navegación inferior de móvil: las tres secciones con icono y texto. */
@Component({
  selector: 'app-nav-inferior',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-inferior.html',
  styleUrl: './nav-inferior.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavInferior {
  protected readonly secciones = SECCIONES;
}
