import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '../../../../routes/layout.css';
import MazoTarjetas from './mazoTarjetas.svelte';

describe('MazoTarjetas', () => {
	it('cada carta es la tarjeta pública real, sin controles a la vista', async () => {
		await page.viewport(1280, 800);
		const { container } = await render(MazoTarjetas);

		await expect.element(page.getByText('Dra. Camila Rivas')).toBeVisible();
		await expect
			.poll(() => container.querySelectorAll('[data-testid="tarjeta-vista"]').length)
			.toBe(5);
		// Las cartas son decorativas: sus botones no se ofrecen a quien navega
		await expect.element(page.getByRole('button')).not.toBeInTheDocument();
	});

	it('en la landing tiene un texto alternativo y las mismas tarjetas', async () => {
		await page.viewport(1280, 800);
		const { container } = await render(MazoTarjetas, { variante: 'landing' });

		await expect.element(page.getByRole('img', { name: /Tarjetas ME de ejemplo/ })).toBeVisible();
		await expect
			.poll(() => container.querySelectorAll('[data-testid="tarjeta-vista"]').length)
			.toBe(5);
	});
});
