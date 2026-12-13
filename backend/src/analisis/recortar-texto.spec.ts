import { recortarTexto } from './recortar-texto';

describe('recortarTexto', () => {
  it('deja igual un texto dentro del límite', () => {
    expect(recortarTexto('Revisar el servicio de facturación', 50)).toBe('Revisar el servicio de facturación');
  });

  it('recorta en la última palabra completa y añade …, sin pasar del límite', () => {
    const largo = 'Aislar el producto, verificar la temperatura con un instrumento calibrado y activar mantenimiento';
    const r = recortarTexto(largo, 50);
    expect(r.length).toBeLessThanOrEqual(50);
    expect(r.endsWith('…')).toBe(true);
    expect(largo.startsWith(r.slice(0, -1).trimEnd())).toBe(true);
    expect(r).toBe('Aislar el producto, verificar la temperatura con…');
  });

  it('quita puntuación colgante antes de los puntos suspensivos', () => {
    expect(recortarTexto('Aislar el producto, verificar la temperatura, activar mantenimiento', 30)).toBe('Aislar el producto, verificar…');
  });

  it('una palabra más larga que el límite se corta', () => {
    expect(recortarTexto('x'.repeat(80), 50)).toHaveLength(50);
  });

  it('recorta espacios de los extremos', () => {
    expect(recortarTexto('  hola  ', 50)).toBe('hola');
  });
});
