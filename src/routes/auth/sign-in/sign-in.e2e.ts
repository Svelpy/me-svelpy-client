/**
 * La página de inicio de sesión por dentro: campos, avisos, estados y enlaces.
 * Los recorridos completos (a dónde entra cada rol, páginas protegidas, cerrar sesión) están en
 * `src/routes/auth.e2e.ts`.
 */
import { expect, test, type Page } from '@playwright/test';
import { apiFalsa, CUENTAS } from '../../e2e.api';
import { enviarLogin } from '../../e2e.utils';

const RUTA = '/auth/sign-in';
const LOGIN = '**/api/v1/auth/login';

const correo = (page: Page) => page.getByLabel('Correo');
const contrasena = (page: Page) => page.getByLabel('Contraseña', { exact: true });
const ingresar = (page: Page) => page.getByRole('button', { name: 'Ingresar' });

test.describe('Formulario', () => {
	test('muestra el título y los campos listos para el gestor de contraseñas', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(RUTA);

		await expect(page).toHaveTitle('Iniciar sesión | ME');
		await expect(page.getByRole('heading', { level: 1, name: 'Entra a tu panel' })).toBeVisible();
		await expect(correo(page)).toHaveAttribute('autocomplete', 'email');
		await expect(contrasena(page)).toHaveAttribute('autocomplete', 'current-password');
		await expect(page.getByRole('alert')).toHaveCount(0);
	});

	test('muestra y vuelve a ocultar la contraseña sin perder lo escrito', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(RUTA);
		await contrasena(page).fill('Clave1234');
		await expect(contrasena(page)).toHaveAttribute('type', 'password');

		await page.getByRole('button', { name: 'Mostrar contraseña' }).click();
		await expect(contrasena(page)).toHaveAttribute('type', 'text');
		await expect(contrasena(page)).toHaveValue('Clave1234');

		await page.getByRole('button', { name: 'Ocultar contraseña' }).click();
		await expect(contrasena(page)).toHaveAttribute('type', 'password');
		await expect(contrasena(page)).toHaveValue('Clave1234');
	});

	test('explica qué falta en cada campo', async ({ page }) => {
		const api = await apiFalsa(page);
		await page.goto(RUTA);
		await ingresar(page).click();
		await expect(correo(page)).toHaveAccessibleDescription('Ingresa un correo.');
		await expect(contrasena(page)).toHaveAccessibleDescription('Ingresa tu contraseña.');
		await expect(correo(page)).toBeFocused();

		// Al corregir un campo, su error se va y queda solo el del otro
		await contrasena(page).fill('Clave1234');
		await correo(page).fill('ana@');
		await ingresar(page).click();
		await expect(correo(page)).toHaveAccessibleDescription(
			'Ingresa un correo válido, como nombre@dominio.com.'
		);
		await expect(contrasena(page)).not.toHaveAttribute('aria-invalid', 'true');

		// El foco va al primer campo con error, aunque no sea el primero del formulario
		await correo(page).fill('ana@me.test');
		await contrasena(page).fill('');
		await ingresar(page).click();
		await expect(contrasena(page)).toBeFocused();
		expect(api.llamadasA('POST', '/auth/login')).toHaveLength(0);
	});

	test('se envía con Enter y limpia el correo de espacios y mayúsculas', async ({ page }) => {
		const api = await apiFalsa(page);
		await page.goto(RUTA);
		await correo(page).fill(`  ${CUENTAS.admin.email.toUpperCase()} `);
		await contrasena(page).fill(CUENTAS.admin.password);
		await contrasena(page).press('Enter');

		await expect(page).toHaveURL(/\/panel\/tarjetas$/);
		expect(api.llamadasA('POST', '/auth/login')[0].cuerpo).toEqual({
			email: CUENTAS.admin.email,
			password: CUENTAS.admin.password
		});
	});

	test('mientras ingresa bloquea el formulario y no lo envía dos veces', async ({ page }) => {
		const api = await apiFalsa(page);
		// El login espera hasta que el test lo suelte
		let soltar = () => {};
		const espera = new Promise<void>((listo) => (soltar = listo));
		await page.route(LOGIN, async (route) => {
			await espera;
			await route.fallback();
		});
		await page.goto(RUTA);
		await enviarLogin(page, CUENTAS.admin);

		const procesando = page.getByRole('button', { name: 'Procesando' });
		await expect(procesando).toHaveAttribute('aria-busy', 'true');
		await expect(correo(page)).toBeDisabled();
		await expect(contrasena(page)).toBeDisabled();
		const ojo = page.getByRole('button', { name: 'Mostrar contraseña' });
		await expect(ojo).toBeDisabled();
		await expect(ojo).toHaveCSS('opacity', '0.5');
		// force: el botón está en aria-disabled y Playwright esperaría a que se active
		await procesando.click({ force: true });

		soltar();
		await expect(page).toHaveURL(/\/panel\/tarjetas$/);
		expect(api.llamadasA('POST', '/auth/login')).toHaveLength(1);
	});
});

test.describe('Errores al ingresar', () => {
	test('tras un error conserva lo escrito y deja volver a intentar', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(RUTA);
		await enviarLogin(page, { email: CUENTAS.admin.email, password: 'Otra1234' });

		const error = page.getByRole('alert');
		await expect(error).toContainText('El correo o la contraseña no son correctos.');
		await expect(correo(page)).toHaveValue(CUENTAS.admin.email);
		await expect(correo(page)).toBeEnabled();
		await expect(contrasena(page)).toBeFocused();

		await contrasena(page).fill(CUENTAS.admin.password);
		await ingresar(page).click();
		await expect(page).toHaveURL(/\/panel\/tarjetas$/);
	});

	test('si falla el servidor no muestra el detalle técnico', async ({ page }) => {
		await apiFalsa(page);
		await page.route(LOGIN, (route) =>
			route.fulfill({
				status: 500,
				contentType: 'application/json',
				headers: {
					'Access-Control-Allow-Origin': route.request().headers()['origin'] ?? '*',
					'Access-Control-Allow-Credentials': 'true',
					'Access-Control-Allow-Headers': 'content-type, authorization, x-csrf-token'
				},
				body: JSON.stringify({
					status: 'error',
					code: 'INTERNAL_ERROR',
					message: 'psycopg.OperationalError'
				})
			})
		);
		await page.goto(RUTA);
		await enviarLogin(page, CUENTAS.admin);
		await expect(page.getByRole('alert')).toContainText(
			'Error interno del servidor. Inténtalo más tarde.'
		);
		await expect(page.getByText('psycopg')).toHaveCount(0);
	});

	test('sin conexión lo dice', async ({ page }) => {
		await apiFalsa(page);
		await page.route(LOGIN, (route) => route.abort('internetdisconnected'));
		await page.goto(RUTA);
		await enviarLogin(page, CUENTAS.admin);
		await expect(page.getByRole('alert')).toContainText(
			'Problema de conexión. Verifica tu internet.'
		);
		await expect(ingresar(page)).toBeVisible();
	});

	test('una cuenta con un rol desconocido no entra y se cierra su sesión', async ({ page }) => {
		const api = await apiFalsa(page);
		api.modificar(CUENTAS.sinTarjeta.email, ({ usuario }) => (usuario.rol = 'auditor'));
		await page.goto(RUTA);
		await enviarLogin(page, CUENTAS.sinTarjeta);

		await expect(page.getByRole('alert')).toContainText('Tu cuenta no tiene acceso a este panel.');
		await expect(page).toHaveURL(/\/auth\/sign-in$/);
		expect(api.llamadasA('POST', '/auth/logout')).toHaveLength(1);
	});
});

test.describe('Cómo se llegó al login', () => {
	test('avisa que la sesión terminó, y un error de ingreso reemplaza el aviso', async ({
		page
	}) => {
		await apiFalsa(page);
		await page.goto(`${RUTA}?motivo=expirada`);
		const avisoSesion = page.getByText(
			'Tu sesión terminó. Vuelve a iniciar sesión para continuar.'
		);
		await expect(avisoSesion).toBeVisible();

		await enviarLogin(page, { email: CUENTAS.admin.email, password: 'Otra1234' });
		await expect(page.getByText('El correo o la contraseña no son correctos.')).toBeVisible();
		await expect(avisoSesion).toHaveCount(0);
	});

	test('la contraseña cambiada se informa como algo bueno, no como alerta', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(`${RUTA}?motivo=password`);
		await expect(
			page.getByRole('status').filter({ hasText: 'Tu contraseña cambió. Ingresa con la nueva.' })
		).toBeVisible();
		await expect(page.getByRole('alert')).toHaveCount(0);
	});

	test('un motivo desconocido en la URL no muestra nada', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(`${RUTA}?motivo=Llama+al+555`);
		await expect(ingresar(page)).toBeVisible();
		await expect(page.getByRole('alert')).toHaveCount(0);
		await expect(page.getByText('Llama al 555')).toHaveCount(0);
	});

	for (const destino of ['https://otro-sitio.test/', '//otro-sitio.test', '/\\otro-sitio.test']) {
		test(`no sale del sitio con redirectTo=${destino}`, async ({ page }) => {
			await apiFalsa(page);
			await page.goto(`${RUTA}?redirectTo=${encodeURIComponent(destino)}`);
			await enviarLogin(page, CUENTAS.admin);
			await expect(page).toHaveURL('/panel/tarjetas');
		});
	}
});

test.describe('Mazo de tarjetas', () => {
	test('en escritorio se ven solo las tarjetas, sin controles', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(RUTA);
		const mazo = page.getByRole('complementary', { name: 'Tarjetas de ejemplo' });
		await expect(mazo.getByText('Dra. Camila Rivas')).toBeVisible();
		await expect(mazo.getByRole('button')).toHaveCount(0);
	});

	test('en pantallas medianas el fondo de las tarjetas va de borde a borde', async ({ page }) => {
		await page.setViewportSize({ width: 890, height: 884 });
		await apiFalsa(page);
		await page.goto(RUTA);
		// Decorativo y sin rol: se busca por el atributo que lo saca del árbol accesible
		// (la primera: dentro también son inertes las tarjetas públicas de cada carta)
		const ventana = page.locator('main [inert]').first();
		await expect(ventana).toBeVisible();
		const caja = await ventana.boundingBox();
		expect(caja!.x).toBeLessThanOrEqual(0);
		expect(caja!.x + caja!.width).toBeGreaterThanOrEqual(890);
	});

	test('en móvil no estorba al formulario', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await apiFalsa(page);
		await page.goto(RUTA);
		await expect(page.getByRole('complementary', { name: 'Tarjetas de ejemplo' })).toBeHidden();
		await expect(ingresar(page)).toBeInViewport();
	});
});

test.describe('Enlaces', () => {
	test('el logo no se mueve cuando aparece un aviso', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(RUTA);
		const logo = page.getByRole('link', { name: 'ME, ir a la página principal' });
		const antes = await logo.boundingBox();
		await enviarLogin(page, { email: CUENTAS.admin.email, password: 'Otra1234' });
		await expect(page.getByRole('alert')).toBeVisible();
		expect(await logo.boundingBox()).toEqual(antes);
	});

	test('lleva al registro y a la página principal', async ({ page }) => {
		await apiFalsa(page);
		await page.goto(RUTA);
		await expect(page.getByRole('link', { name: 'ME, ir a la página principal' })).toHaveAttribute(
			'href',
			'/'
		);
		await page.getByRole('link', { name: 'Crea tu tarjeta' }).click();
		await expect(page).toHaveURL('/auth/sign-up');
	});
});
