import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EventoService } from './services/evento';

@Component({
  imports: [RouterOutlet],
  standalone: true,
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  constructor(public eventoService: EventoService) {}
}
