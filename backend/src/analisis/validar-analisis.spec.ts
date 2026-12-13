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
  it('rechaza impacto vacío o > 120', () => {
    expect(() => validarAnalisis({ ...ok, impacto: '  ' })).toThrow(AnalisisInvalidoError);
    expect(() => validarAnalisis({ ...ok, impacto: 'a'.repeat(121) })).toThrow(AnalisisInvalidoError);
  });
  it('rechaza accion_recomendada > 250', () => {
    expect(() => validarAnalisis({ ...ok, accion_recomendada: 'a'.repeat(251) })).toThrow(AnalisisInvalidoError);
  });
  it('descarta claves extra', () => {
    expect(validarAnalisis({ ...ok, ejecutar: 'rm -rf' })).toEqual(ok);
  });
});
