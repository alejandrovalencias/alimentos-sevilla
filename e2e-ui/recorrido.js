// Recorrido de UI con navegador real (Chromium headless) sobre la app local.
// Requisitos: datos recién cargados (cd backend && npm run db:reset), API (3000) y frontend (5173)
// arriba, y el servicio de notificaciones DETENIDO: el script lo arranca, lo detiene y lo reinicia.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

const BASE = 'http://localhost:5173';
const REPO = path.resolve(process.argv[2] ?? '..');
const SHOTS = path.join(__dirname, 'shots');
require('fs').mkdirSync(SHOTS, { recursive: true });
const resultados = [];
let notif = null;

function ok(paso, cond, detalle = '') {
  resultados.push(`${cond ? 'OK  ' : 'FAIL'} ${paso}${detalle ? ' — ' + detalle : ''}`);
}

function arrancarNotif() {
  notif = spawn(process.execPath, ['src/server.js'], { cwd: path.join(REPO, 'notificaciones'), stdio: 'ignore' });
  return new Promise((r) => setTimeout(r, 1500));
}
function detenerNotif() {
  if (notif) notif.kill();
  notif = null;
  return new Promise((r) => setTimeout(r, 800));
}

async function elegir(page, label, opcion) {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: opcion, exact: true }).click();
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'es-CO' });
  const page = await ctx.newPage();
  const dialogos = [];
  page.on('dialog', (d) => { dialogos.push(d.message()); d.dismiss(); });
  const erroresConsola = [];
  page.on('console', (m) => m.type() === 'error' && erroresConsola.push(m.text()));
  const shot = (n) => page.screenshot({ path: path.join(SHOTS, `${n}.png`), fullPage: true });

  try {
    await arrancarNotif();

    // 1. Ruta protegida sin sesión
    await page.goto(`${BASE}/solicitudes`);
    await page.waitForURL('**/login');
    ok('1 sin sesión redirige a /login', page.url().endsWith('/login'));
    await shot('01-login');

    // 2. Credenciales incorrectas
    await page.getByLabel('Email').fill('demo@sevilla.local');
    await page.getByLabel('Contraseña').fill('mala');
    await page.getByRole('button', { name: 'Entrar' }).click();
    const alerta = page.getByRole('alert');
    await alerta.waitFor();
    ok('2 credenciales incorrectas', (await alerta.textContent()).includes('Credenciales inválidas'));
    await shot('02-login-error');

    // 3. Login correcto + indicadores
    await page.getByLabel('Contraseña').fill('Demo1234!');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await page.waitForURL('**/solicitudes');
    await page.getByRole('table').waitFor();
    const filas = await page.locator('tbody tr').count();
    const textoInd = await page.locator('main, body').first().innerText();
    ok('3 login y listado', filas === 6, `${filas} filas`);
    ok('3 indicadores 6 / 3', /Total de solicitudes\s*6/.test(textoInd) && /Pendientes\s*3/.test(textoInd));
    await shot('03-listado');

    // 4. Filtros
    await elegir(page, 'Estado', 'Pendiente');
    await elegir(page, 'Área', 'Finanzas');
    await page.waitForURL(/estado=Pendiente.*area=Finanzas|area=Finanzas.*estado=Pendiente/);
    await page.waitForTimeout(500);
    const filasFiltradas = await page.locator('tbody tr').allInnerTexts();
    ok('4 filtro Pendiente+Finanzas', filasFiltradas.length > 0 && filasFiltradas.every((t) => t.includes('Finanzas') && t.includes('Pendiente')), `${filasFiltradas.length} filas`);
    await shot('04-filtros');
    await elegir(page, 'Estado', 'Resuelta');
    await page.getByText('No hay solicitudes').waitFor();
    ok('4 lista vacía con mensaje', await page.getByText('Ninguna solicitud coincide').isVisible());
    await shot('05-vacio');
    await page.getByRole('button', { name: 'Limpiar filtros' }).first().click();
    await page.waitForTimeout(500);
    ok('4 limpiar filtros', (await page.locator('tbody tr').count()) === 6);

    // 5. Crear: validación en cliente y creación
    await page.getByRole('link', { name: 'Nueva solicitud' }).click();
    await page.getByRole('button', { name: 'Crear solicitud' }).click();
    ok('5 validación formulario vacío', await page.getByText('El título es obligatorio').isVisible() && await page.getByText('Selecciona un área').isVisible());
    await shot('06-form-validacion');
    await page.getByLabel('Título').fill('Error de facturación');
    await page.getByLabel('Descripción').fill('El sistema de facturación está caído, urgente');
    await elegir(page, 'Área', 'Tecnología');
    await elegir(page, 'Prioridad', 'Media');
    await page.getByRole('button', { name: 'Crear solicitud' }).click();
    await page.getByText('Análisis IA').waitFor();
    const det = await page.locator('body').innerText();
    ok('5 detalle con código SOL-007', det.includes('SOL-007'));
    ok('5 análisis etiquetado Simulado', det.includes('Simulado (reglas locales)'));
    ok('5 análisis sugiere Alta / Incidente tecnológico', det.includes('Incidente tecnológico') && /Prioridad sugerida\s*Alta/.test(det));
    ok('5 la prioridad del usuario se conserva (Media)', (await page.locator('.MuiChip-label').allInnerTexts()).includes('Media'));
    await shot('07-detalle');
    const urlDetalle = page.url();

    // 6. Aplicar sugerencia
    await page.getByRole('button', { name: /Aplicar sugerencia/ }).click();
    await page.waitForTimeout(800);
    const chips = await page.locator('.MuiChip-label').allInnerTexts();
    ok('6 aplicar sugerencia cambia a Alta', chips.includes('Alta') && !chips.includes('Media'));
    ok('6 botón Aplicar desaparece', !(await page.getByRole('button', { name: /Aplicar sugerencia/ }).isVisible()));
    await shot('08-sugerencia-aplicada');

    // 7. Notificación con el servicio arriba (y doble clic)
    let enviosApi = 0;
    page.on('request', (r) => r.url().includes('/notificaciones') && r.method() === 'POST' && enviosApi++);
    const btnEnviar = page.getByRole('button', { name: 'Enviar notificación' });
    await btnEnviar.dblclick();
    await page.getByText(/Notificación NOT-\d+ recibida/).waitFor();
    ok('7 envío OK muestra NOT-001', await page.getByText('Notificación NOT-001 recibida').isVisible());
    ok('7 doble clic envía una sola vez', enviosApi === 1, `${enviosApi} peticiones`);
    await shot('09-notificacion-ok');

    // 8. Servicio detenido
    await detenerNotif();
    const t0 = Date.now();
    await page.getByRole('button', { name: 'Enviar notificación' }).click();
    const err = page.getByText('El servicio de notificaciones no está disponible');
    await err.first().waitFor({ timeout: 7000 });
    const ms = Date.now() - t0;
    ok('8 fallo informado en < 5 s', ms < 5000, `${ms} ms`);
    ok('8 sin mensaje de éxito nuevo', !(await page.getByText('Notificación NOT-002').isVisible()));
    ok('8 botón vuelve a estar activo', await page.getByRole('button', { name: 'Enviar notificación' }).isEnabled());
    ok('8 historial registra Fallida', await page.getByText('Fallida', { exact: true }).waitFor({ timeout: 3000 }).then(() => true, () => false));
    await shot('10-notificacion-fallo');

    // 9. Reiniciar servicio y Reintentar
    await arrancarNotif();
    await page.getByRole('button', { name: 'Reintentar' }).click();
    await page.getByText(/Notificación NOT-\d+ recibida/).waitFor();
    ok('9 reintento tras reiniciar OK', true, await page.getByText(/Notificación NOT-\d+ recibida/).innerText());
    await shot('11-reintento-ok');

    // 10. Persistencia: recargar
    await page.reload();
    await page.getByText('Análisis IA').waitFor();
    const hist = await page.locator('body').innerText();
    ok('10 tras recargar conserva solicitud e historial', hist.includes('SOL-007') && (hist.match(/Enviada · NOT-/g) || []).length === 2 && hist.includes('Fallida'));

    // 11. Editar estado
    await page.getByRole('link', { name: 'Editar' }).click();
    await page.getByRole('button', { name: 'Guardar cambios' }).waitFor();
    await elegir(page, 'Estado', 'En curso');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await page.waitForURL(urlDetalle);
    await page.getByText('Análisis IA').waitFor();
    ok('11 edición guarda estado En curso', (await page.locator('.MuiChip-label').allInnerTexts()).includes('En curso'));
    await shot('12-editado');

    // 12. HTML literal
    await page.goto(`${BASE}/solicitudes/nueva`);
    await page.getByLabel('Título').fill('<script>alert(1)</script><b>negrita</b>');
    await page.getByLabel('Descripción').fill('<img src=x onerror=alert(2)> texto de prueba');
    await elegir(page, 'Área', 'Operaciones');
    await elegir(page, 'Prioridad', 'Baja');
    await page.getByRole('button', { name: 'Crear solicitud' }).click();
    await page.getByText('Análisis IA').waitFor();
    const h1 = await page.getByRole('heading', { level: 1 }).innerText();
    ok('12 HTML se muestra literal', h1 === '<script>alert(1)</script><b>negrita</b>');
    ok('12 no se ejecutó ningún script', dialogos.length === 0 && (await page.locator('h1 b, img[src="x"]').count()) === 0);
    await shot('13-html-literal');

    // 13. Eliminar: cancelar y confirmar
    await page.getByRole('button', { name: 'Eliminar' }).click();
    await page.getByRole('dialog').waitFor();
    await shot('14-confirmar-eliminar');
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await page.waitForTimeout(400);
    ok('13 cancelar no elimina', (await page.getByRole('heading', { level: 1 }).innerText()).includes('<script>'));
    await page.getByRole('button', { name: 'Eliminar' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
    await page.waitForURL('**/solicitudes');
    await page.getByRole('table').waitFor();
    ok('13 eliminar vuelve al listado sin la solicitud', !(await page.locator('body').innerText()).includes('<script>'));
    const indFinal = await page.locator('body').innerText();
    ok('13 indicadores actualizados (7 / 3)', /Total de solicitudes\s*7/.test(indFinal) && /Pendientes\s*3/.test(indFinal));

    // 14. Móvil 375 px
    const movil = await browser.newContext({ viewport: { width: 375, height: 760 }, isMobile: true, hasTouch: true, locale: 'es-CO' });
    await movil.addCookies(await ctx.cookies());
    const pm = await movil.newPage();
    await pm.goto(`${BASE}/solicitudes`);
    await pm.locator('.MuiCard-root').first().waitFor();
    ok('14 móvil: tarjetas en lugar de tabla', (await pm.locator('table').count()) === 0 && (await pm.locator('.MuiCard-root').count()) === 7);
    const anchoDoc = await pm.evaluate(() => document.documentElement.scrollWidth);
    ok('14 móvil: sin scroll horizontal (listado)', anchoDoc <= 375, `${anchoDoc}px`);
    await pm.screenshot({ path: path.join(SHOTS, '15-movil-listado.png'), fullPage: true });
    await pm.goto(urlDetalle);
    await pm.getByText('Análisis IA').waitFor();
    const anchoDet = await pm.evaluate(() => document.documentElement.scrollWidth);
    ok('14 móvil: sin scroll horizontal (detalle)', anchoDet <= 375, `${anchoDet}px`);
    await pm.screenshot({ path: path.join(SHOTS, '16-movil-detalle.png'), fullPage: true });
    await pm.goto(`${BASE}/solicitudes/nueva`);
    await pm.getByRole('button', { name: 'Crear solicitud' }).waitFor();
    await pm.screenshot({ path: path.join(SHOTS, '17-movil-form.png'), fullPage: true });
    await movil.close();

    // 15. Logout
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await page.waitForURL('**/login');
    const me = await page.request.get(`${BASE}/api/auth/me`);
    ok('15 logout vuelve a /login y la sesión deja de valer', me.status() === 401);
    await page.goto(`${BASE}/solicitudes`);
    await page.waitForURL('**/login');
    ok('15 tras logout la ruta protegida redirige', page.url().endsWith('/login'));

    ok('Consola del navegador sin errores', erroresConsola.filter((e) => !e.includes('status of 401') && !e.includes('status of 503')).length === 0, erroresConsola.join(' | ').slice(0, 300));
  } catch (e) {
    resultados.push(`FAIL excepción: ${e.message.split('\n')[0]}`);
    await shot('99-error').catch(() => {});
  } finally {
    await detenerNotif();
    await browser.close();
    console.log(resultados.join('\n'));
    console.log(`\n${resultados.filter((r) => r.startsWith('OK')).length}/${resultados.length} OK`);
  }
})();
