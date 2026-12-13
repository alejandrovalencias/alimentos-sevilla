import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import { createTheme } from '@mui/material';

/** Tokens de marca de Alimentos Sevilla. */
export const marca = {
  oliva: '#3B5B2E',
  olivaOscuro: '#2C4622',
  trigo: '#D9A23A',
  tinta: '#1F2A1F',
  fondo: '#F5F6F1',
  borde: '#DDE2D6',
  apagado: '#5E6B5A',
};

const titulos = '"Bricolage Grotesque Variable", "Figtree Variable", system-ui, sans-serif';

export const theme = createTheme({
  palette: {
    primary: { main: marca.oliva, dark: marca.olivaOscuro, contrastText: '#FFFFFF' },
    secondary: { main: marca.trigo, contrastText: marca.tinta },
    background: { default: marca.fondo, paper: '#FFFFFF' },
    text: { primary: marca.tinta, secondary: marca.apagado },
    divider: marca.borde,
    success: { main: '#2E7D32' },
    warning: { main: '#B26A00' },
    info: { main: '#1F6F8B' },
    error: { main: '#B3261E' },
  },
  typography: {
    fontFamily: '"Figtree Variable", system-ui, sans-serif',
    h4: { fontFamily: titulos, fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontFamily: titulos, fontWeight: 700, letterSpacing: '-0.015em' },
    h6: { fontFamily: titulos, fontWeight: 650 },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { border: `1px solid ${marca.borde}`, borderRadius: 12 } },
    },
    MuiAppBar: { styleOverrides: { root: { border: 'none', borderRadius: 0 } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 600, color: marca.apagado, backgroundColor: '#EEF1E9', borderBottomColor: marca.borde },
        body: { borderBottomColor: marca.borde },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 14 } } },
  },
});
