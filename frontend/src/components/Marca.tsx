import { Box, Typography } from '@mui/material';
import { LOGO_BLANCO } from '../theme';

interface Props {
  /** Alto del logo en píxeles. */
  alto?: number;
  /** Muestra "Solicitudes internas" junto al logo (barra superior). */
  conSubtitulo?: boolean;
}

/** Logo de Alimentos Sevilla (versión blanca, para fondos azules). */
export function Marca({ alto = 36, conSubtitulo = false }: Props) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box component="img" src={LOGO_BLANCO} alt="Alimentos Sevilla" sx={{ height: alto, width: 'auto', display: 'block' }} />
      {conSubtitulo && (
        <Typography
          component="span"
          sx={{ pl: 1.5, borderLeft: '1px solid rgba(255,255,255,0.35)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', display: { xs: 'none', sm: 'block' } }}
        >
          Solicitudes internas
        </Typography>
      )}
    </Box>
  );
}
