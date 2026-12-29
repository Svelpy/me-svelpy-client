import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { MoonIcon, SunIcon, UserIcon } from '#lib/icons/outline/index.ts';
import type { DropdownItem } from '#lib/interfaces/index.ts';
import DropdownMenu from './dropdownMenu.svelte';

function opciones(valor: string, alElegir = vi.fn(), action = vi.fn()): DropdownItem[] {
	return [
		{ id: 'cuenta', label: 'Mi cuenta', icon: UserIcon, action },
		{
			id: 'tema',
			tipo: 'segmentos',
			label: 'Tema',
			opciones: [
				{ valor: 'claro', label: 'Claro', icon: SunIcon },
				{ valor: 'oscuro', label: 'Oscuro', icon: MoonIcon }
			],
			valor,
			alElegir,
			divider: true
		}
	];
}

describe('DropdownMenu con una fila de segmentos', () => {
	it('elegir un segmento avisa el valor y deja el menú abierto', async () => {
		const alElegir = vi.fn();
		const screen = await render(DropdownMenu, {
			options: opciones('claro', alElegir),
			width: 240,
			isOpen: true,
			label: 'Tu cuenta'
		});
		const grupo = screen.getByRole('group', { name: 'Tema' });
		await expect
			.element(grupo.getByRole('menuitemradio', { name: 'Claro' }))
			.toHaveAttribute('aria-checked', 'true');
		await grupo.getByRole('menuitemradio', { name: 'Oscuro' }).click();

		expect(alElegir).toHaveBeenCalledWith('oscuro');
		await expect.element(screen.getByRole('menu', { name: 'Tu cuenta' })).toBeInTheDocument();
	});

	it('las flechas llegan a los segmentos y las laterales se mueven entre ellos', async () => {
		const screen = await render(DropdownMenu, {
			options: opciones('claro'),
			width: 240,
			isOpen: true,
			label: 'Tu cuenta'
		});
		const cuenta = screen.getByRole('menuitem', { name: 'Mi cuenta' });
		(cuenta.element() as HTMLElement).focus();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(screen.getByRole('menuitemradio', { name: 'Claro' })).toHaveFocus();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(screen.getByRole('menuitemradio', { name: 'Oscuro' })).toHaveFocus();
	});

	it('una opción normal ejecuta su acción y cierra el menú', async () => {
		const action = vi.fn();
		const screen = await render(DropdownMenu, {
			options: opciones('claro', vi.fn(), action),
			width: 240,
			isOpen: true,
			label: 'Tu cuenta'
		});
		await screen.getByRole('menuitem', { name: 'Mi cuenta' }).click();
		expect(action).toHaveBeenCalled();
		await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
	});
});
