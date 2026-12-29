import { userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import MenuPublicacion from './menuPublicacion.svelte';

const base = { slug: 'doctora-prueba', onPublicar: () => {}, onDespublicar: () => {} };

describe('MenuPublicacion', () => {
	it('publicada: el estado abre un menú y pasar a borrador pide confirmación', async () => {
		const onDespublicar = vi.fn();
		const screen = await render(MenuPublicacion, {
			...base,
			publicada: true,
			puedePublicar: true,
			onDespublicar
		});
		const estado = screen.getByRole('button', { name: /Publicada/ });
		await expect.element(estado).toHaveAttribute('aria-haspopup', 'menu');

		await estado.click();
		await expect
			.element(screen.getByRole('menu', { name: 'Visibilidad de tu tarjeta' }))
			.toHaveAccessibleDescription('Cualquiera con tu enlace o tu QR la ve.');
		await screen.getByRole('menuitem', { name: 'Pasar a borrador' }).click();
		expect(onDespublicar).not.toHaveBeenCalled();

		const dialogo = screen.getByRole('alertdialog', { name: '¿Pasar tu tarjeta a borrador?' });
		await expect.element(dialogo).toBeVisible();
		await dialogo.getByRole('button', { name: 'Pasar a borrador' }).click();
		expect(onDespublicar).toHaveBeenCalledOnce();
	});

	it('cancelar la confirmación no cambia nada y devuelve el foco al estado', async () => {
		const onDespublicar = vi.fn();
		const screen = await render(MenuPublicacion, {
			...base,
			publicada: true,
			puedePublicar: true,
			onDespublicar
		});
		const estado = screen.getByRole('button', { name: /Publicada/ });
		await estado.click();
		await screen.getByRole('menuitem', { name: 'Pasar a borrador' }).click();
		await screen.getByRole('button', { name: 'Cancelar' }).click();

		expect(onDespublicar).not.toHaveBeenCalled();
		await expect.element(estado).toHaveFocus();
	});

	it('en borrador que se puede publicar ofrece publicar sin confirmación', async () => {
		const onPublicar = vi.fn();
		const screen = await render(MenuPublicacion, {
			...base,
			publicada: false,
			puedePublicar: true,
			onPublicar
		});
		await screen.getByRole('button', { name: /Borrador/ }).click();
		await screen.getByRole('menuitem', { name: 'Publicar tarjeta' }).click();
		expect(onPublicar).toHaveBeenCalledOnce();
	});

	it('en borrador que no se puede publicar es solo la insignia', async () => {
		const screen = await render(MenuPublicacion, {
			...base,
			publicada: false,
			puedePublicar: false
		});
		await expect.element(screen.getByText('Borrador')).toBeVisible();
		expect(screen.container.querySelector('button')).toBeNull();
	});

	it('el menú se cierra con Escape', async () => {
		const screen = await render(MenuPublicacion, {
			...base,
			publicada: true,
			puedePublicar: true
		});
		const estado = screen.getByRole('button', { name: /Publicada/ });
		await estado.click();
		await expect.element(screen.getByRole('menu')).toBeVisible();
		await userEvent.keyboard('{Escape}');
		await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(estado).toHaveAttribute('aria-expanded', 'false');
	});
});
