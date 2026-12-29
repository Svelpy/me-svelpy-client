import { userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import BotonPublicarFree from './botonPublicarFree.svelte';

describe('BotonPublicarFree', () => {
	it('no se deshabilita: al tocarlo explica que publicar es parte de Pro', async () => {
		const screen = await render(BotonPublicarFree, { slug: 'doctora-prueba' });
		const boton = screen.getByRole('button', { name: 'Publicar tarjeta' });
		await expect.element(boton).toHaveAttribute('aria-expanded', 'false');

		await boton.click();
		await expect.element(boton).toHaveAttribute('aria-expanded', 'true');
		await expect.element(screen.getByText('Publicar es parte del plan Pro')).toBeVisible();
		await expect
			.element(screen.getByRole('link', { name: 'Activar Pro por WhatsApp' }))
			.toHaveAttribute('href', expect.stringContaining('wa.me'));
	});

	it('se cierra con Escape y devuelve el foco al botón', async () => {
		const screen = await render(BotonPublicarFree, { slug: 'doctora-prueba' });
		const boton = screen.getByRole('button', { name: 'Publicar tarjeta' });
		await boton.click();
		await expect.element(screen.getByText('Publicar es parte del plan Pro')).toBeVisible();

		await userEvent.keyboard('{Escape}');
		await expect
			.element(screen.getByText('Publicar es parte del plan Pro'))
			.not.toBeInTheDocument();
		await expect.element(boton).toHaveFocus();
	});
});
