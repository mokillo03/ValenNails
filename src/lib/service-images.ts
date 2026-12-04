/**
 * Utilidades para manejar múltiples fotos de un servicio almacenadas
 * en la columna `foto_url` (text) de Supabase manteniendo compatibilidad
 * con URLs simples existentes.
 */

export function parseServicioFotos(fotoUrl: string | null | undefined): string[] {
  if (!fotoUrl) return [];
  const trimmed = fotoUrl.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim());
      }
    } catch {
      // Si no es JSON válido, tratarlo como una única URL
    }
  }

  return [trimmed];
}

export function serializeServicioFotos(fotos: string[]): string | null {
  const limpias = Array.from(
    new Set(
      fotos
        .filter((f): f is string => typeof f === 'string')
        .map((f) => f.trim())
        .filter((f) => f.length > 0)
    )
  );

  if (limpias.length === 0) return null;
  if (limpias.length === 1) return limpias[0];
  return JSON.stringify(limpias);
}
