import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Vista de la sección Recomendación; su `h2` recibe el foco al llegar desde la navegación. */
@Component({
  selector: 'app-vista-recomendacion',
  templateUrl: './vista-recomendacion.html',
  styleUrl: './vista-recomendacion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaRecomendacion {}
