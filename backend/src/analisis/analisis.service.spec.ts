import { AnalisisService } from './analisis.service';
import { AnalisisProvider, ResultadoAnalisis } from './providers/analisis-provider';
import { SimuladoProvider } from './providers/simulado.provider';

const valido: ResultadoAnalisis = {
  categoria: 'Incidente tecnológico' as ResultadoAnalisis['categoria'],
  area: 'Tecnología' as ResultadoAnalisis['area'],
  prioridad: 'Alta' as ResultadoAnalisis['prioridad'],
  impacto: 'Operación comercial',
  accion_recomendada: 'Revisar el servicio de facturación',
};

function montar(principal: AnalisisProvider) {
  const guardados: Record<string, unknown>[] = [];
  const repo = { crear: jest.fn((d: Record<string, unknown>) => { guardados.push(d); return Promise.resolve(d); }), ultimoDe: jest.fn() };
  const service = new AnalisisService(principal, repo as never, new SimuladoProvider());
  return { service, guardados };
}

const openai = (analizar: () => Promise<unknown>): AnalisisProvider =>
  ({ origen: 'openai', modelo: 'gpt-5.6-luna', analizar } as unknown as AnalisisProvider);

describe('AnalisisService (proveedor real con respaldo simulado)', () => {
  it('usa el proveedor real y guarda su origen y modelo', async () => {
    const { service, guardados } = montar(openai(() => Promise.resolve(valido)));
    await service.generarYGuardar('s1', 'Error de facturación', 'caído');
    expect(guardados[0]).toMatchObject({ origen: 'openai', modelo: 'gpt-5.6-luna', categoria: 'Incidente tecnológico' });
  });

  it('si el proveedor real falla, usa el simulado y lo deja indicado', async () => {
    const { service, guardados } = montar(openai(() => Promise.reject(new Error('OpenAI 500'))));
    await service.generarYGuardar('s1', 'Error de facturación', 'El sistema está caído, urgente');
    expect(guardados[0]).toMatchObject({ origen: 'simulado', modelo: null, area: 'Tecnología', prioridad: 'Alta' });
  });

  it('si el proveedor real devuelve algo inválido, usa el simulado', async () => {
    const { service, guardados } = montar(openai(() => Promise.resolve({ ...valido, area: 'Ventas' })));
    await service.generarYGuardar('s1', 'Hola', 'Una pregunta');
    expect(guardados[0]).toMatchObject({ origen: 'simulado' });
  });

  it('si el modelo real se pasa de 50 caracteres, se recorta (no se descarta el análisis real)', async () => {
    const largo = { ...valido, accion_recomendada: 'Aislar el producto, verificar la temperatura con un instrumento calibrado' };
    const { service, guardados } = montar(openai(() => Promise.resolve(largo)));
    await service.generarYGuardar('s1', 'Cuarto frío', 'temperatura alta');
    expect(guardados[0]).toMatchObject({ origen: 'openai' });
    expect((guardados[0].accionRecomendada as string).length).toBeLessThanOrEqual(50);
    expect(guardados[0].accionRecomendada).toMatch(/…$/);
  });

  it('expone el modo activo para la interfaz', () => {
    expect(montar(openai(() => Promise.resolve(valido))).service.modo()).toEqual({ modo: 'openai', modelo: 'gpt-5.6-luna' });
    expect(montar(new SimuladoProvider()).service.modo()).toEqual({ modo: 'simulado', modelo: null });
  });

  it('con el simulado como principal no hay doble llamada', async () => {
    const { service, guardados } = montar(new SimuladoProvider());
    await service.generarYGuardar('s1', 'Hola', 'Una pregunta');
    expect(guardados).toHaveLength(1);
    expect(guardados[0]).toMatchObject({ origen: 'simulado' });
  });
});
