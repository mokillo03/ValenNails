export type EstadoTurno = 'pendiente' | 'confirmado' | 'completado' | 'cancelado';
export type MetodoPago = 'pendiente' | 'efectivo' | 'transferencia' | 'tarjeta';
export type TipoMovimiento = 'ingreso' | 'egreso';

export interface Profesional {
  id: number;
  nombre: string;
  apellido: string;
  especialidad: string;
  telefono: string;
  dni: string;
  activo: boolean;
}

export interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  dni: string;
  correo: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Servicio {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  duracion: number; // en minutos
  categoria: string;
  foto_url: string | null;
  activo: boolean;
}

export interface HorarioFijo {
  id: number;
  hora: string; // "HH:mm:ss" o "HH:mm"
  activo: boolean;
}

export interface Turno {
  id: number;
  fecha_hora: string; // ISO timestamptz
  estado: EstadoTurno;
  precio_cobrado: number;
  sena: number;
  metodo_pago: MetodoPago;
  notas: string | null;
  profesional_id: number;
  cliente_id: number;
  servicio_id: number;
  // Relaciones
  cliente?: Cliente;
  profesional?: Profesional;
  servicio?: Servicio;
}

export interface MovimientoCaja {
  id: number;
  tipo: TipoMovimiento;
  concepto: string;
  monto: number;
  metodo_pago: 'efectivo' | 'transferencia' | 'tarjeta';
  fecha: string; // ISO timestamptz
  turno_id: number | null;
}

export interface TurnoReservaForm {
  servicio_id: number;
  profesional_id: number;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:mm
  cliente: {
    nombre: string;
    apellido: string;
    dni: string;
    telefono: string;
    correo?: string;
  };
  notas?: string;
}
