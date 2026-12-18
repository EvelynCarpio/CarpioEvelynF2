import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class EventoService {
  private apiUrl = 'http://localhost/CarpioEvelynF2/backend/api.php';
  tab = signal<'clientes' | 'eventos' | 'reservaciones'>('clientes');

  constructor(private http: HttpClient) {}

  
  listarEventos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?accion=eventos`);
  }
  crearEvento(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}?accion=eventos`, data);
  }
  editarEvento(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}?accion=eventos`, data);
  }
  eliminarEvento(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}?accion=eventos&id=${id}`);
  }



  listarClientes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?accion=clientes`);
  }
  crearCliente(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}?accion=clientes`, data);
  }
  editarCliente(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}?accion=clientes`, data);
  }
  eliminarCliente(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}?accion=clientes&id=${id}`);
  }

 


  listarReservaciones(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?accion=reservaciones`);
  }
  crearReservacion(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}?accion=reservaciones`, data);
  }
  editarReservacion(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}?accion=reservaciones`, data);
  }
  eliminarReservacion(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}?accion=reservaciones&id=${id}`);
  }

 
}