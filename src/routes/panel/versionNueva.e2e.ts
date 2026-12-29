import { expect, test } from '@playwright/test';
import { apiFalsa, CUENTAS } from '../e2e.api';
import { iniciarSesion } from '../e2e.utils';

test.use({ viewport: { width: 1440, height: 900 } });

// Una pestaña abierta desde antes de un despliegue no debe seguir guardando con el código viejo
test('con una versión nueva desplegada, el panel lo avisa y carga la nueva al navegar', async ({
	page
}) => {
	await apiFalsa(page);
	await iniciarSesion(page, CUENTAS.ana);
	const lateral = page.getByRole('complementary', { name: 'Partes de la tarjeta' });
	await expect(lateral).toBeVisible();
	await expect(page.getByText('Hay una nueva versión disponible')).toHaveCount(0);

	// Se despliega otra versión: SvelteKit la detecta al volver a la pestaña
	await page.route('**/_app/version.json', (route) =>
		route.fulfill({ json: { version: 'otra-version' } })
	);
	await page.evaluate(() => {
		(window as unknown as { pestanaVieja?: boolean }).pestanaVieja = true;
		window.dispatchEvent(new Event('focus'));
	});
	await expect(page.getByText('Hay una nueva versión disponible')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Actualizar' })).toBeVisible();

	// La siguiente navegación carga la página completa (la marca de la pestaña vieja desaparece)
	await lateral.getByRole('link', { name: 'Contacto' }).click();
	await expect(page).toHaveURL(/seccion=contacto/);
	await expect
		.poll(() => page.evaluate(() => (window as unknown as { pestanaVieja?: boolean }).pestanaVieja))
		.toBeUndefined();
});
