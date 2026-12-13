import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

interface Props {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  confirmando?: boolean;
  textoConfirmar?: string;
  onConfirmar(): void;
  onCancelar(): void;
}

export function ConfirmDialog({ abierto, titulo, mensaje, confirmando, textoConfirmar = 'Eliminar', onConfirmar, onCancelar }: Props) {
  return (
    <Dialog open={abierto} onClose={confirmando ? undefined : onCancelar} fullWidth maxWidth="xs">
      <DialogTitle>{titulo}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ wordBreak: 'break-word' }}>{mensaje}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancelar} disabled={confirmando}>
          Cancelar
        </Button>
        <Button color="error" variant="contained" onClick={onConfirmar} disabled={confirmando}>
          {confirmando ? <CircularProgress size={20} color="inherit" /> : textoConfirmar}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
