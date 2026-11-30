import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Vista de la sección Favoritos; su `h2` recibe el foco al llegar desde la navegación. */
@Component({
  selector: 'app-vista-favoritos',
  templateUrl: './vista-favoritos.html',
  styleUrl: './vista-favoritos.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaFavoritos {}
