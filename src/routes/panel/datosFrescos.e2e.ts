import { expect, test } from '@playwright/test';
import { apiFalsa, CUENTAS, TARJETA_PUBLICA, type ApiFalsa } from '../e2e.api';
import { aviso, iniciarSesion } from '../e2e.utils';

// Ancho de escritorio: el editor muestra la barra de partes al lado del formulario
test.use({ viewport: { width: 1440, height: 900 } });

const ID = TARJETA_PUBLICA.id;

/** Lo que guardó «otro dispositivo»: cambia la tarjeta en el servidor sin pasar por esta pestaña */
function desdeOtroDispositivo(api: ApiFalsa, cambios: Record<string, unknown>) {
	api.modificar(CUENTAS.ana.email, (registro) => Object.assign(registro.tarjeta!, cambios));
}

test.describe('Datos de la tarjeta frescos del servidor', () => {
	let api: ApiFalsa;

	test.beforeEach(async ({ page }) => {
		api = await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.ana);
	});

	test('al volver al editor trae lo que se guardó en otro dispositivo', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=acerca');
		const presentacion = page.getByRole('textbox', { name: 'Tu presentación' });
		await expect(presentacion).toBeVisible();

		desdeOtroDispositivo(api, { acerca_de_mi: 'Escrito en el teléfono' });

		// Sale a Mi cuenta y vuelve sin recargar: la tarjeta se pide de nuevo al servidor
		await page.getByRole('button', { name: 'Menú de tu cuenta' }).click();
		await page.getByRole('menuitem', { name: 'Mi cuenta', exact: true }).click();
		await expect(page).toHaveURL(/\/panel\/cuenta/);
		await page.getByRole('button', { name: 'Menú de tu cuenta' }).click();
		await page.getByRole('menuitem', { name: 'Mi tarjeta', exact: true }).click();
		await page
			.getByRole('complementary', { name: 'Partes de la tarjeta' })
			.getByRole('link', { name: 'Acerca de mí' })
			.click();
		await expect(presentacion).toHaveValue('Escrito en el teléfono');
	});

	test('guardar Perfil manda solo lo que se tocó y no pisa lo de otro dispositivo', async ({
		page
	}) => {
		await page.goto('/panel/mi-tarjeta?seccion=perfil');
		const cargo = page.getByLabel('Cargo', { exact: true });
		await cargo.fill('Alergóloga');

		desdeOtroDispositivo(api, {
			apellidos: 'Desde el teléfono',
			acerca_de_mi: 'Escrito en el teléfono'
		});

		// Vuelve a la pestaña (pasada la espera mínima entre recargas)
		await page.waitForTimeout(5_500);
		await page.evaluate(() => window.dispatchEvent(new Event('focus')));

		// Lo no tocado toma lo nuevo; lo que se está escribiendo se conserva
		await expect(page.getByLabel('Apellidos', { exact: true })).toHaveValue('Desde el teléfono');
		await expect(cargo).toHaveValue('Alergóloga');

		await page.getByRole('button', { name: 'Guardar cambios' }).click();
		await expect(aviso(page, 'Cambios guardados')).toBeVisible();
		expect(api.llamadasA('PATCH', `/tarjetas/${ID}`).at(-1)!.cuerpo).toEqual({
			cargo: 'Alergóloga'
		});
		const tarjeta = api.porEmail(CUENTAS.ana.email)!.tarjeta!;
		expect(tarjeta.acerca_de_mi).toBe('Escrito en el teléfono');
		expect(tarjeta.apellidos).toBe('Desde el teléfono');
	});
});
