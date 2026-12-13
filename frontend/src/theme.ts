import '@fontsource-variable/figtree';
import { createTheme } from '@mui/material';

/** Tokens de marca tomados del logo de Alimentos Sevilla (azul #174577 con blanco). */
export const marca = {
  azul: '#174577',
  azulOscuro: '#0F3359',
  azulClaro: '#5C93CF',
  ambar: '#D9932B',
  tinta: '#18293D',
  fondo: '#F3F6FA',
  borde: '#D8E0EA',
  apagado: '#566880',
};

export const LOGO_BLANCO = '/marca/logo-alimentos-sevilla-blanco.png';

export const theme = createTheme({
  palette: {
    primary: { main: marca.azul, dark: marca.azulOscuro, contrastText: '#FFFFFF' },
    secondary: { main: marca.azulClaro, contrastText: '#FFFFFF' },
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
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.015em' },
    h6: { fontWeight: 650 },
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
        head: { fontWeight: 600, color: marca.apagado, backgroundColor: '#EAF0F7', borderBottomColor: marca.borde },
        body: { borderBottomColor: marca.borde },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 14 } } },
  },
});
