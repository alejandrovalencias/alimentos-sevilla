import HistoryIcon from "@mui/icons-material/History";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Solicitud } from "../types";
import { EstadoChip, PrioridadChip } from "./Chips";
import { HistorialDialog } from "./HistorialDialog";

/** Fecha en formato día-mes-año (13-12-2026). */
const fecha = (iso: string) => {
  const d = new Date(iso);
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${dos(d.getDate())}-${dos(d.getMonth() + 1)}-${d.getFullYear()}`;
};

export function SolicitudesLista({
  solicitudes,
}: {
  solicitudes: Solicitud[];
}) {
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const abrir = (id: string) => navigate(`/solicitudes/${id}`);
  const [historialDe, setHistorialDe] = useState<{
    id: string;
    codigo: string;
  } | null>(null);
  const dialogo = (
    <HistorialDialog
      solicitud={historialDe}
      onClose={() => setHistorialDe(null)}
    />
  );

  if (movil) {
    return (
      <>
        {dialogo}
        <Stack spacing={1.5}>
          {solicitudes.map((s) => (
            <Card key={s.id} variant="outlined">
              <CardActionArea onClick={() => abrir(s.id)}>
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 600, color: "primary.main" }}
                    >
                      {s.codigo}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {s.area}
                    </Typography>
                  </Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 600, wordBreak: "break-word" }}
                  >
                    {s.titulo}
                  </Typography>
                  <Box
                    sx={{ display: "flex", gap: 1, mt: 1, flexWrap: "wrap" }}
                  >
                    <EstadoChip estado={s.estado} />
                    <PrioridadChip prioridad={s.prioridad} />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ ml: "auto", alignSelf: "center" }}
                    >
                      {fecha(s.createdAt)}
                    </Typography>
                  </Box>
                </CardContent>
              </CardActionArea>
              <CardActions sx={{ pt: 0, px: 2, pb: 1.5 }}>
                <Button
                  size="small"
                  startIcon={<HistoryIcon />}
                  onClick={() => setHistorialDe({ id: s.id, codigo: s.codigo })}
                >
                  Historial
                </Button>
              </CardActions>
            </Card>
          ))}
        </Stack>
      </>
    );
  }

  return (
    <>
      {dialogo}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Código</TableCell>
              <TableCell>Título</TableCell>
              <TableCell>Área</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Prioridad</TableCell>
              <TableCell>Creada</TableCell>
              <TableCell align="center">Historial</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {solicitudes.map((s) => (
              <TableRow
                key={s.id}
                hover
                onClick={() => abrir(s.id)}
                sx={{ cursor: "pointer" }}
              >
                <TableCell
                  sx={{
                    whiteSpace: "nowrap",
                    fontWeight: 600,
                    color: "primary.main",
                  }}
                >
                  {s.codigo}
                </TableCell>
                <TableCell sx={{ maxWidth: 360, wordBreak: "break-word" }}>
                  {s.titulo}
                </TableCell>
                <TableCell>{s.area}</TableCell>
                <TableCell>
                  <EstadoChip estado={s.estado} />
                </TableCell>
                <TableCell>
                  <PrioridadChip prioridad={s.prioridad} />
                </TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  {fecha(s.createdAt)}
                </TableCell>
                <TableCell align="center" sx={{ py: 0 }}>
                  <Tooltip title="Ver historial de cambios">
                    <IconButton
                      size="small"
                      aria-label={`Ver historial de ${s.codigo}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setHistorialDe({ id: s.id, codigo: s.codigo });
                      }}
                    >
                      <HistoryIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
