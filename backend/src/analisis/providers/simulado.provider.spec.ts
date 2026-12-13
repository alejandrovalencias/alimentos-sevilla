import { validarAnalisis } from '../validar-analisis';
import { SimuladoProvider } from './simulado.provider';

describe('SimuladoProvider', () => {
  const p = new SimuladoProvider();

  it('identifica su origen como simulado y sin modelo', () => {
    expect(p.origen).toBe('simulado');
    expect(p.modelo).toBeNull();
  });

  it('incidente tecnológico urgente → Tecnología / Alta', async () => {
    const r = await p.analizar('Error de facturación', 'El sistema de facturación está caído, urgente');
    expect(r).toMatchObject({ categoria: 'Incidente tecnológico', area: 'Tecnología', prioridad: 'Alta' });
  });

  it('reembolso → Finanzas / Media / Solicitud financiera', async () => {
    const r = await p.analizar('Reembolso', 'Solicito el pago de un reembolso de viaje');
    expect(r).toMatchObject({ area: 'Finanzas', prioridad: 'Media', categoria: 'Solicitud financiera' });
  });

  it('logística → Operaciones / Requerimiento operativo', async () => {
    const r = await p.analizar('Proveedor', 'Retraso en el envío del proveedor de inventario');
    expect(r).toMatchObject({ area: 'Operaciones', categoria: 'Requerimiento operativo' });
  });

  it('sin coincidencias → Consulta general / Operaciones / Baja', async () => {
    const r = await p.analizar('Hola', 'Una pregunta');
    expect(r).toMatchObject({ categoria: 'Consulta general', area: 'Operaciones', prioridad: 'Baja' });
  });

  it('ignora tildes y mayúsculas', async () => {
    const r = await p.analizar('NÓMINA', 'vacaciones');
    expect(r.area).toBe('Recursos Humanos');
  });

  it('es determinista', async () => {
    const a = await p.analizar('Servidor caído', 'No funciona la red');
    const b = await p.analizar('Servidor caído', 'No funciona la red');
    expect(a).toEqual(b);
  });

  it('texto con HTML produce un análisis válido', async () => {
    const r = await p.analizar('<script>alert(1)</script>', '<b>error</b> en el sistema');
    expect(() => validarAnalisis(r)).not.toThrow();
  });

  it('impacto y acción caben en 50 caracteres para cualquier entrada', async () => {
    for (const [t, d] of [['x'.repeat(120), 'error'], ['Reembolso', 'pago'], ['Vacaciones', 'nómina'], ['Bodega', 'inventario'], ['Hola', 'nada']]) {
      const r = await p.analizar(t, d);
      expect(r.impacto.length).toBeLessThanOrEqual(50);
      expect(r.accion_recomendada.length).toBeLessThanOrEqual(50);
    }
  });
});
