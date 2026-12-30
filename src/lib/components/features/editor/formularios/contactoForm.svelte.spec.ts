import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ContactoForm from './contactoForm.svelte';

const guardar = async () => {};

describe('ContactoForm', () => {
	it('el primer contacto de su tipo nace principal', async () => {
		const screen = await render(ContactoForm, { id: 'f', inicial: null, guardar });
		await expect
			.element(screen.getByRole('switch', { name: 'Es el principal' }))
			.toHaveAttribute('aria-checked', 'true');
	});

	it('si su tipo ya tiene un principal, el nuevo no lo es', async () => {
		const screen = await render(ContactoForm, {
			id: 'f',
			inicial: null,
			guardar,
			tiposConPrincipal: ['phone']
		});
		await expect
			.element(screen.getByRole('switch', { name: 'Es el principal' }))
			.toHaveAttribute('aria-checked', 'false');
	});

	it('la etiqueta del teléfono usa el ejemplo del rubro', async () => {
		const screen = await render(ContactoForm, {
			id: 'f',
			inicial: null,
			guardar,
			ejemploTelefono: 'Celular, Salón…'
		});
		await expect
			.element(screen.getByLabelText('Etiqueta'))
			.toHaveAttribute('placeholder', 'Celular, Salón…');
	});
});
