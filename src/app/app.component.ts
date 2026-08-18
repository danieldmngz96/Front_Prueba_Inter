import { Component } from '@angular/core';
import { EstudiantesComponent } from './components/estudiantes/estudiantes.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [EstudiantesComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'estudiantes-frontend';
}
