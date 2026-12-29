import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '../../../../routes/layout.css';
import MazoTarjetas from './mazoTarjetas.svelte';

describe('MazoTarjetas', () => {
	it('muestra solo las tarjetas, sin controles', async () => {
		await page.viewport(1280, 800);
		render(MazoTarjetas);

		await expect.element(page.getByText('Dra. Camila Rivas')).toBeVisible();
		await expect.element(page.getByRole('button')).not.toBeInTheDocument();
	});
});
