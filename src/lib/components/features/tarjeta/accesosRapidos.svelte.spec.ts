import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import AccesosRapidos from './accesosRapidos.svelte';
import { tarjetaDePrueba } from './tarjetaDePrueba.ts';

/** Una tarjeta con los 5 accesos: WhatsApp, llamar, correo, cómo llegar y agendar */
function tarjetaConCincoAccesos() {
	const base = tarjetaDePrueba();
	return tarjetaDePrueba({
		contactos: [
			...base.contactos,
			{
				...base.contactos[0],
				id: 'correo',
				tipo: 'email',
				valor: 'hola@ejemplo.com',
				is_wpp: false
			}
		],
		ubicaciones: [
			{
				id: 'u1',
				nombre: 'Oficina',
				direccion: 'Calle Sucre 10',
				ciudad: 'Santa Cruz',
				departamento: null,
				pais: 'Bolivia',
				maps_url: null,
				lat: null,
				lng: null,
				orden: 0,
				horarios: []
			}
		],
		redes: [{ id: 'r1', red: 'calendly', url: 'https://calendly.com/prueba', username: null }]
	} as never);
}

describe('AccesosRapidos', () => {
	it('con 5 accesos en un celular angosto ninguna etiqueta se corta', async () => {
		const screen = await render(AccesosRapidos, { tarjeta: tarjetaConCincoAccesos() });
		screen.container.style.width = '300px';
		const accesos = screen.getByRole('list', { name: 'Accesos rápidos' });
		expect(accesos.getByRole('link').all()).toHaveLength(5);
		await expect.element(screen.getByText('Cómo llegar')).toBeInTheDocument();
		const etiquetas = [...screen.container.querySelectorAll('li span')] as HTMLElement[];
		for (const etiqueta of etiquetas) {
			expect(etiqueta.scrollWidth).toBeLessThanOrEqual(etiqueta.clientWidth);
			expect(etiqueta.scrollHeight).toBeLessThanOrEqual(etiqueta.clientHeight + 1);
		}
	});
});
