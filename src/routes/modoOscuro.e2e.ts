import { expect, test } from '@playwright/test';
import { apiFalsa, CUENTAS, TARJETA_PUBLICA } from './e2e.api';
import { iniciarSesion } from './e2e.utils';

type Page = import('@playwright/test').Page;

const esOscuro = (page: Page) =>
	page.evaluate(() => document.documentElement.classList.contains('dark'));

/** En el login el tema es un solo botón que abre un menú corto */
async function elegirEnLogin(page: Page, modo: 'Claro' | 'Oscuro' | 'Como el sistema') {
	await page.getByRole('button', { name: /^Tema:/ }).click();
	await page.getByRole('menu', { name: 'Tema' }).getByRole('menuitemradio', { name: modo }).click();
}

test.beforeEach(async ({ page }) => {
	await apiFalsa(page);
});

test.describe('Modo oscuro', () => {
	test('se elige en el login, se guarda y sigue en el panel', async ({ page }) => {
		await page.goto('/auth/sign-in');
		await expect(page.getByRole('menuitemradio')).toHaveCount(0);
		await elegirEnLogin(page, 'Oscuro');
		await expect(page.locator('html')).toHaveClass(/\bdark\b/);
		await expect(page.getByRole('button', { name: 'Tema: Oscuro' })).toBeVisible();

		await iniciarSesion(page, CUENTAS.superadmin);
		await expect(page.locator('html')).toHaveClass(/\bdark\b/);
		await page.reload();
		await expect(page.locator('html')).toHaveClass(/\bdark\b/);
	});

	for (const [rol, cuenta] of [
		['user', CUENTAS.ana],
		['superadmin', CUENTAS.superadmin]
	] as const) {
		test(`en el panel (${rol}) se cambia desde el menú de la cuenta`, async ({ page }) => {
			await iniciarSesion(page, cuenta);
			// Las tres opciones ya no están sueltas en la barra ni en el menú lateral
			await expect(page.getByRole('menuitemradio')).toHaveCount(0);

			await page.getByRole('button', { name: 'Menú de tu cuenta' }).click();
			const tema = page
				.getByRole('menu', { name: 'Tu cuenta' })
				.getByRole('group', { name: 'Tema' });
			await tema.getByRole('menuitemradio', { name: 'Oscuro' }).click();

			await expect(page.locator('html')).toHaveClass(/\bdark\b/);
			// El menú sigue abierto para ver el cambio, con Oscuro marcado
			await expect(tema.getByRole('menuitemradio', { name: 'Oscuro' })).toHaveAttribute(
				'aria-checked',
				'true'
			);
			await page.reload();
			await expect(page.locator('html')).toHaveClass(/\bdark\b/);
		});
	}

	test('se aplica antes de que cargue la app, sin destello claro', async ({ page }) => {
		await page.goto('/auth/sign-in');
		await elegirEnLogin(page, 'Oscuro');
		// Sin el JavaScript de la app solo corre el script de app.html
		await page.route('**/_app/**', (route) => route.abort());
		await page.reload();
		expect(await esOscuro(page)).toBe(true);
	});

	test('"Como el sistema" sigue la preferencia del dispositivo', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.goto('/auth/sign-in');
		await elegirEnLogin(page, 'Como el sistema');
		await expect(page.locator('html')).toHaveClass(/\bdark\b/);

		await page.emulateMedia({ colorScheme: 'light' });
		await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
	});

	test('la tarjeta pública conserva su paleta aunque el panel esté oscuro', async ({ page }) => {
		await page.goto('/auth/sign-in');
		await elegirEnLogin(page, 'Oscuro');
		await page.goto(`/${TARJETA_PUBLICA.slug}`);
		// Fondo de la tarjeta (tema Claro del ejemplo): #FFFFFF
		await expect(page.getByTestId('tarjeta-vista')).toHaveCSS(
			'background-color',
			'rgb(255, 255, 255)'
		);
	});
});
