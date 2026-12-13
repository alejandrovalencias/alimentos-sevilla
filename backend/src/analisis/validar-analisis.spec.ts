import { AnalisisInvalidoError, validarAnalisis } from './validar-analisis';

const ok = {
  categoria: 'Incidente tecnológico',
  area: 'Tecnología',
  prioridad: 'Alta',
  impacto: 'Operación comercial',
  accion_recomendada: 'Revisar el servicio de facturación',
};

describe('validarAnalisis', () => {
  it('acepta el ejemplo del enunciado', () => {
    expect(validarAnalisis(ok)).toEqual(ok);
  });
  it('rechaza un valor que no es objeto', () => {
    expect(() => validarAnalisis('texto')).toThrow(AnalisisInvalidoError);
    expect(() => validarAnalisis(null)).toThrow(AnalisisInvalidoError);
  });
  it('rechaza clave faltante', () => {
    const { accion_recomendada: _omit, ...sinAccion } = ok;
    expect(() => validarAnalisis(sinAccion)).toThrow(AnalisisInvalidoError);
  });
  it('rechaza area fuera de catálogo', () => {
    expect(() => validarAnalisis({ ...ok, area: 'Ventas' })).toThrow(AnalisisInvalidoError);
  });
  it('rechaza categoria y prioridad fuera de catálogo', () => {
    expect(() => validarAnalisis({ ...ok, categoria: 'Otra' })).toThrow(AnalisisInvalidoError);
    expect(() => validarAnalisis({ ...ok, prioridad: 'Urgente' })).toThrow(AnalisisInvalidoError);
  });
  it('rechaza impacto vacío o > 50', () => {
    expect(() => validarAnalisis({ ...ok, impacto: '  ' })).toThrow(AnalisisInvalidoError);
    expect(() => validarAnalisis({ ...ok, impacto: 'a'.repeat(51) })).toThrow(AnalisisInvalidoError);
  });
  it('acepta textos de hasta 50 (no obliga a usar los 50)', () => {
    expect(validarAnalisis({ ...ok, impacto: 'a'.repeat(50), accion_recomendada: 'Revisar' }).accion_recomendada).toBe('Revisar');
  });
  it('acción recomendada: acepta hasta 400 y rechaza más', () => {
    expect(validarAnalisis({ ...ok, accion_recomendada: 'a'.repeat(400) }).accion_recomendada).toHaveLength(400);
    expect(() => validarAnalisis({ ...ok, accion_recomendada: 'a'.repeat(401) })).toThrow(AnalisisInvalidoError);
  });
  it('descarta claves extra', () => {
    expect(validarAnalisis({ ...ok, ejecutar: 'rm -rf' })).toEqual(ok);
  });
});
