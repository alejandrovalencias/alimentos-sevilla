import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { Alert, Box, Button, Chip, CircularProgress, Paper, Typography } from '@mui/material';
import type { Analisis, Solicitud } from '../types';

interface Props {
  analisis: Analisis | null;
  solicitud: Solicitud;
  ocupado: boolean;
  onAplicar(): void;
  onReanalizar(): void;
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {valor}
      </Typography>
    </Box>
  );
}

export function AnalisisCard({ analisis, solicitud, ocupado, onAplicar, onReanalizar }: Props) {
  const difiere = !!analisis && (analisis.area !== solicitud.area || analisis.prioridad !== solicitud.prioridad);
  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
        <AutoAwesomeIcon color="secondary" fontSize="small" />
        <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
          Análisis IA
        </Typography>
        {analisis && (
          <Chip
            size="small"
            color={analisis.origen === 'simulado' ? 'warning' : 'success'}
            label={analisis.origen === 'simulado' ? 'Simulado (reglas locales)' : `IA real (${analisis.modelo ?? 'modelo'})`}
          />
        )}
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
        Es una sugerencia: no modifica la solicitud salvo que la apliques.
      </Typography>

      {analisis ? (
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <Dato etiqueta="Categoría" valor={analisis.categoria} />
          <Dato etiqueta="Área sugerida" valor={analisis.area} />
          <Dato etiqueta="Prioridad sugerida" valor={analisis.prioridad} />
          <Dato etiqueta="Impacto" valor={analisis.impacto} />
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Dato etiqueta="Acción recomendada" valor={analisis.accionRecomendada} />
          </Box>
        </Box>
      ) : (
        <Alert severity="info">Esta solicitud aún no tiene análisis.</Alert>
      )}

      <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
        {difiere && (
          <Button variant="contained" color="secondary" onClick={onAplicar} disabled={ocupado}>
            Aplicar sugerencia ({analisis!.area} · {analisis!.prioridad})
          </Button>
        )}
        <Button variant="outlined" onClick={onReanalizar} disabled={ocupado} startIcon={ocupado ? <CircularProgress size={16} /> : undefined}>
          Re-analizar
        </Button>
      </Box>
    </Paper>
  );
}
