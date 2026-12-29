import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { TEMA_UI_KEY } from '#lib/constants/keys.ts';
import { modoColor } from '#lib/stores/temaUi.ts';
import SelectorTema from './selectorTema.svelte';

afterEach(() => {
	modoColor.set('claro');
	localStorage.removeItem(TEMA_UI_KEY);
});

describe('SelectorTema', () => {
	it('muestra un solo botón con el modo elegido, sin las tres opciones a la vista', async () => {
		modoColor.set('claro');
		const screen = await render(SelectorTema);
		const boton = screen.getByRole('button', { name: 'Tema: Claro' });
		await expect.element(boton).toHaveAttribute('aria-expanded', 'false');
		await expect
			.element(screen.getByRole('menuitemradio', { name: 'Oscuro' }))
			.not.toBeInTheDocument();
	});

	it('el menú elige el modo oscuro, lo aplica a la página y lo guarda en el navegador', async () => {
		modoColor.set('claro');
		const screen = await render(SelectorTema);
		await screen.getByRole('button', { name: 'Tema: Claro' }).click();

		const menu = screen.getByRole('menu', { name: 'Tema' });
		await expect
			.element(menu.getByRole('menuitemradio', { name: 'Claro' }))
			.toHaveAttribute('aria-checked', 'true');
		await menu.getByRole('menuitemradio', { name: 'Oscuro' }).click();

		expect(document.documentElement.classList.contains('dark')).toBe(true);
		expect(localStorage.getItem(TEMA_UI_KEY)).toBe('oscuro');
		await expect.element(screen.getByRole('button', { name: 'Tema: Oscuro' })).toHaveFocus();
	});

	it('se maneja con el teclado y Escape cierra devolviendo el foco', async () => {
		modoColor.set('sistema');
		const screen = await render(SelectorTema);
		const boton = screen.getByRole('button', { name: 'Tema: Como el sistema' });
		(boton.element() as HTMLElement).focus();
		await userEvent.keyboard('{Enter}');

		const claro = screen.getByRole('menuitemradio', { name: 'Claro' });
		await expect.element(claro).toHaveFocus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(screen.getByRole('menuitemradio', { name: 'Oscuro' })).toHaveFocus();
		await userEvent.keyboard('{Escape}');

		await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
		await expect.element(boton).toHaveFocus();
	});
});
