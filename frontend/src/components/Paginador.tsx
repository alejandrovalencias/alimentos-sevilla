import { TablePagination } from '@mui/material';

export const TAMANOS_PAGINA = [5, 10, 25];

interface Props {
  total: number;
  pagina: number;
  porPagina: number;
  onPagina(p: number): void;
  onPorPagina(n: number): void;
}

/** Paginador en español (páginas desde 1). */
export function Paginador({ total, pagina, porPagina, onPagina, onPorPagina }: Props) {
  return (
    <TablePagination
      component="div"
      count={total}
      page={pagina - 1}
      rowsPerPage={porPagina}
      rowsPerPageOptions={TAMANOS_PAGINA}
      onPageChange={(_e, p) => onPagina(p + 1)}
      onRowsPerPageChange={(e) => onPorPagina(Number(e.target.value))}
      labelRowsPerPage="Por página"
      labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
      getItemAriaLabel={(tipo) =>
        tipo === 'next' ? 'Página siguiente' : tipo === 'previous' ? 'Página anterior' : tipo === 'first' ? 'Primera página' : 'Última página'
      }
      sx={{ mt: 1, '.MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'flex-end' } }}
    />
  );
}

/** Lee un entero positivo de la URL; si no es válido (o no está permitido) usa el valor por defecto. */
export function leerNumero(p: URLSearchParams, clave: string, porDefecto: number, permitidos?: number[]): number {
  const n = Number(p.get(clave));
  if (!Number.isInteger(n) || n < 1) return porDefecto;
  return permitidos && !permitidos.includes(n) ? porDefecto : n;
}
