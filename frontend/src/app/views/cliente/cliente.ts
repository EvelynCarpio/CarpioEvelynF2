import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EventoService } from '../../services/evento';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-cliente',
  styleUrl: './cliente.css',
  templateUrl: './cliente.html',
  standalone: true,
})
export class Cliente implements OnInit {

  eventos: any[] = [];
  clientes: any[] = [];
  reservaciones: any[] = [];

  nuevoEvento: any = { evento_id: null, nombre: '', descripcion: '', fecha: '', ubicacion: '' };
  nuevoCliente: any = { cliente_id: null, nombre: '', apellido: '', email: '', telefono: '' };
  nuevaReservacion: any = { reservacion_id: null, evento_id: '', cliente_id: '' };

  mensaje = '';
  tipoAlerta: 'exito' | 'error' = 'exito';

  constructor(public eventoService: EventoService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarTodo();
  }

  cargarTodo(): void {
    this.eventoService.listarEventos().subscribe(res => {
      this.eventos = res ?? [];
      this.cdr.detectChanges();
    });
    this.eventoService.listarClientes().subscribe(res => {
      this.clientes = res ?? [];
      this.cdr.detectChanges();
    });
    this.eventoService.listarReservaciones().subscribe(res => {
      this.reservaciones = res ?? [];
      this.cdr.detectChanges();
    });
  }

  // --- EVENTOS ---
  guardarEvento() {
    const nombre = this.nuevoEvento.nombre?.trim();
    const fecha = this.nuevoEvento.fecha?.trim();
    const ubicacion = this.nuevoEvento.ubicacion?.trim();

    if (!nombre || !fecha || !ubicacion) {
      this.mostrarMensaje('Complete los campos obligatorios del evento', 'error');
      return;
    }

    if (this.nuevoEvento.evento_id) {
      this.eventoService.editarEvento(this.nuevoEvento).subscribe(() => {
        this.mostrarMensaje('Evento actualizado.', 'exito');
        this.cancelarEvento();
        this.cargarTodo();
      });
    } else {
      this.eventoService.crearEvento(this.nuevoEvento).subscribe(() => {
        this.mostrarMensaje('Evento agregado.', 'exito');
        this.cancelarEvento();
        this.cargarTodo();
      });
    }
  }

  editarEvento(e: any) {
    this.nuevoEvento = { ...e };
  }

  cancelarEvento() {
    this.nuevoEvento = { evento_id: null, nombre: '', descripcion: '', fecha: '', ubicacion: '' };
  }

  eliminarEvento(id: number) {
    if (!confirm('¿Desea eliminar evento?')) return;
    this.eventoService.eliminarEvento(id).subscribe(() => {
      this.mostrarMensaje('Eliminado.', 'exito');
      this.cargarTodo();
    });
  }

  // --- CLIENTES ---
  guardarCliente() {
    const nombre = this.nuevoCliente.nombre?.trim();
    const apellido = this.nuevoCliente.apellido?.trim();
    const telefono = this.nuevoCliente.telefono?.trim();
    const email = this.nuevoCliente.email?.trim();

    if (!nombre || !apellido || !telefono || !email) {
      this.mostrarMensaje('Complete todos los campos del cliente.', 'error');
      return;
    }

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!correoValido) {
      this.mostrarMensaje('Ingrese un correo electrónico válido.', 'error');
      return;
    }

    if (this.nuevoCliente.cliente_id) {
      this.eventoService.editarCliente(this.nuevoCliente).subscribe(() => {
        this.mostrarMensaje('Cliente actualizado.', 'exito');
        this.cancelarCliente();
        this.cargarTodo();
      });
    } else {
      this.eventoService.crearCliente(this.nuevoCliente).subscribe(() => {
        this.mostrarMensaje('Cliente agregado.', 'exito');
        this.cancelarCliente();
        this.cargarTodo();
      });
    }
  }

  editarCliente(c: any) {
    this.nuevoCliente = { ...c };
  }

  cancelarCliente() {
    this.nuevoCliente = { cliente_id: null, nombre: '', apellido: '', email: '', telefono: '' };
  }

  eliminarCliente(id: number) {
    if (!confirm('Desea eliminar este cliente?')) return;
    this.eventoService.eliminarCliente(id).subscribe(() => {
      this.mostrarMensaje('Cliente eliminado.', 'exito');
      this.cargarTodo();
    });
  }

  // --- RESERVACIONES ---
  guardarReservacion() {
    if (!this.nuevaReservacion.evento_id || !this.nuevaReservacion.cliente_id) {
      this.mostrarMensaje('Seleccione un evento y un cliente para la reservación.', 'error');
      return;
    }

    if (this.nuevaReservacion.reservacion_id) {
      this.eventoService.editarReservacion(this.nuevaReservacion).subscribe(() => {
        this.mostrarMensaje('Reservación actualizada.', 'exito');
        this.cancelarReservacion();
        this.cargarTodo();
      });
    } else {
      this.eventoService.crearReservacion(this.nuevaReservacion).subscribe(() => {
        this.mostrarMensaje('Reservación agregada.', 'exito');
        this.cancelarReservacion();
        this.cargarTodo();
      });
    }
  }

  editarReservacion(r: any) {
    this.nuevaReservacion = {
      reservacion_id: r.reservacion_id,
      evento_id: r.evento_id,
      cliente_id: r.cliente_id
    };
  }

  cancelarReservacion() {
    this.nuevaReservacion = { reservacion_id: null, evento_id: '', cliente_id: '' };
  }

  eliminarReservacion(id: number) {
    if (!confirm('¿Desea eliminar esta reservación?')) return;
    this.eventoService.eliminarReservacion(id).subscribe(() => {
      this.mostrarMensaje('Reservación eliminada.', 'exito');
      this.cargarTodo();
    });
  }

  exportarPDF() {
    const doc = new jsPDF();
    doc.text('Reporte de Reservaciones de Eventos', 14, 16);

    autoTable(doc, {
      startY: 22,
      head: [['ID', 'Evento', 'Fecha', 'Ubicación', 'Cliente', 'Email', 'Teléfono']],
      body: this.reservaciones.map(r => [
        r.reservacion_id, r.evento, r.fecha_evento, r.ubicacion, r.cliente, r.email, r.telefono
      ])
    });

    doc.save('reporte.pdf');
  }

  mostrarMensaje(texto: string, tipo: 'exito' | 'error' = 'exito') {
    this.mensaje = texto;
    this.tipoAlerta = tipo;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.mensaje = '';
      this.cdr.detectChanges();
    }, 3000);
  }
}