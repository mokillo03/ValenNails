import { STUDIO_CONFIG } from './constants';

/**
 * Retorna la fecha actual en formato YYYY-MM-DD en la zona horaria de Salta / Argentina (UTC-3).
 */
export function getTodayDateString(): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: STUDIO_CONFIG.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now); // Retorna YYYY-MM-DD
}

/**
 * Combina una fecha 'YYYY-MM-DD' y una hora 'HH:mm' en una cadena ISO con offset de Argentina (-03:00).
 * Ejemplo: '2026-11-28', '10:00' -> '2026-11-28T10:00:00-03:00'
 */
export function buildArgentinaISO(dateStr: string, timeStr: string): string {
  // Asegurar formato HH:mm:ss
  const cleanTime = timeStr.trim().slice(0, 5);
  return `${dateStr}T${cleanTime}:00-03:00`;
}

/**
 * Verifica si una combinación de fecha ('YYYY-MM-DD') y hora ('HH:mm')
 * en zona horaria de Salta / Argentina (UTC-3) ya pasó respecto al momento actual.
 */
export function isSlotInPast(dateStr: string, timeStr: string): boolean {
  if (!dateStr || !timeStr) return true;
  const slotDate = new Date(buildArgentinaISO(dateStr, timeStr));
  if (Number.isNaN(slotDate.getTime())) return true;
  return slotDate.getTime() <= Date.now();
}

/**
 * Formatea una fecha ISO a formato legible en Argentina (ej. "Sábado 28 de Noviembre de 2026")
 */
export function formatLongDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: STUDIO_CONFIG.timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Formatea una fecha ISO a formato corto (ej. "28/11/2026")
 */
export function formatShortDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: STUDIO_CONFIG.timeZone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

/**
 * Extrae la hora HH:mm en zona horaria de Argentina desde un ISO timestamptz.
 */
export function formatTimeOnly(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: STUDIO_CONFIG.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Extrae solo YYYY-MM-DD de un ISO timestamptz en zona horaria de Argentina.
 */
export function extractLocalDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: STUDIO_CONFIG.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

/**
 * Normaliza una cadena de hora de la base de datos (que puede venir como '10:00:00') a 'HH:mm'
 */
export function normalizeTime(time: string): string {
  if (!time) return '';
  return time.slice(0, 5);
}

/**
 * Formatea un monto numérico a Moneda Argentina ($ 15.000)
 */
export function formatCurrency(amount: number | string | null | undefined): string {
  const numeric = typeof amount === 'string' ? parseFloat(amount) : amount ?? 0;
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numeric);
}
