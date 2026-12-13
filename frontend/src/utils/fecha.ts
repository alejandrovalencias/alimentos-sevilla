const dos = (n: number) => String(n).padStart(2, '0');

/** Fecha y hora local en formato día-mes-año hora:minutos (24 h), p. ej. 13-12-2026 13:56. */
export function fechaHoraCorta(iso: string): string {
  const d = new Date(iso);
  return `${dos(d.getDate())}-${dos(d.getMonth() + 1)}-${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}
