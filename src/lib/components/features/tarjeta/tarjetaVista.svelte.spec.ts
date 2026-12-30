import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { aPublica } from '#lib/utils/tarjeta.ts';
import { tarjetaCompletaDePrueba, tarjetaDePrueba } from './tarjetaDePrueba.ts';
import TarjetaVista from './tarjetaVista.svelte';

/** Títulos de las secciones, en el orden en que aparecen */
function titulos(contenedor: HTMLElement): string[] {
	return [...contenedor.querySelectorAll('section h2')].map((h) => h.textContent?.trim() ?? '');
}

describe('TarjetaVista', () => {
	it('muestra la identidad y las secciones con contenido, en su orden', async () => {
		const screen = await render(TarjetaVista, { tarjeta: tarjetaDePrueba() });
		await expect
			.element(screen.getByRole('heading', { level: 1, name: 'Dra. Lucía Prueba' }))
			.toBeVisible();
		// Vitrina, ubicación, redes, formación y certificaciones están vacías: no se muestran
		expect(titulos(screen.container)).toEqual(['Acerca de mí', 'Contacto', 'Preguntas frecuentes']);
	});

	it('respeta el orden, la visibilidad y el título propio de cada sección', async () => {
		const base = tarjetaCompletaDePrueba();
		const secciones = base.secciones.map((seccion) => {
			if (seccion.clave === 'faq') return { ...seccion, orden: -1, titulo: 'Dudas frecuentes' };
			if (seccion.clave === 'acerca') return { ...seccion, is_visible: false };
			return seccion;
		});
		// Lo mismo que publica la API: solo lo visible, en su orden
		const screen = await render(TarjetaVista, { tarjeta: aPublica({ ...base, secciones }) });
		expect(titulos(screen.container)).toEqual(['Dudas frecuentes', 'Contacto']);
	});

	it('el QR de pago y la agenda se ofrecen en Contacto', async () => {
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({
				qr_pago_url: 'https://res.cloudinary.com/demo/qr.png',
				redes: [{ id: 'r1', red: 'calendly', url: 'https://calendly.com/lucia', username: null }]
			})
		});
		await expect.element(screen.getByRole('button', { name: 'Pagar con QR' })).toBeVisible();
		await expect.element(screen.getByRole('link', { name: 'Agendar cita' })).toBeVisible();
	});

	it('«Descargar QR» entrega una imagen WebP, no un SVG', async () => {
		let descarga: { nombre: string; tipo: string } | undefined;
		const crear = vi.spyOn(URL, 'createObjectURL');
		const click = vi
			.spyOn(HTMLAnchorElement.prototype, 'click')
			.mockImplementation(function (this: HTMLAnchorElement) {
				const blob = crear.mock.calls.at(-1)?.[0] as Blob;
				descarga = { nombre: this.download, tipo: blob.type };
			});
		try {
			const tarjeta = tarjetaDePrueba();
			const screen = await render(TarjetaVista, { tarjeta });
			await screen.getByRole('button', { name: 'Código QR' }).click();
			await screen.getByRole('button', { name: 'Descargar QR' }).click();
			await expect
				.poll(() => descarga)
				.toEqual({ nombre: `${tarjeta.slug}-qr.webp`, tipo: 'image/webp' });
		} finally {
			click.mockRestore();
			crear.mockRestore();
		}
	});

	it.each(['arriba', 'abajo', 'izquierda', 'derecha'] as const)(
		'con la empresa en «%s» se ven su logo y su nombre',
		async (nombre_empresa_posicion) => {
			const screen = await render(TarjetaVista, {
				tarjeta: tarjetaDePrueba({
					nombre_empresa: 'Consultorio Norte',
					logo_empresa_url: 'https://res.cloudinary.com/demo/logo.png',
					nombre_empresa_posicion
				})
			});
			await expect.element(screen.getByText('Consultorio Norte')).toBeInTheDocument();
			expect(screen.container.querySelector('img[src$="logo.png"]')).not.toBeNull();
		}
	);

	it('con la empresa oculta no se ve ni el logo ni el nombre', async () => {
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({
				nombre_empresa: 'Consultorio Norte',
				logo_empresa_url: 'https://res.cloudinary.com/demo/logo.png',
				nombre_empresa_posicion: 'oculto'
			})
		});
		expect(screen.container.textContent).not.toContain('Consultorio Norte');
		expect(screen.container.querySelector('img[src$="logo.png"]')).toBeNull();
	});

	it('muestra la foto de presentación en «Acerca de mí», aun sin texto', async () => {
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({
				acerca_de_mi: null,
				photo_usuario_url: 'https://res.cloudinary.com/demo/presentacion.jpg'
			})
		});
		await expect
			.element(screen.getByRole('img', { name: 'Imagen de la presentación de Dra. Lucía Prueba' }))
			.toHaveAttribute('src', 'https://res.cloudinary.com/demo/presentacion.jpg');
		await expect.element(screen.getByRole('heading', { name: 'Acerca de mí' })).toBeVisible();
	});

	it('muestra el rubro bajo el cargo y no lo repite si es lo mismo', async () => {
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({ cargo: 'Neonatóloga', rubro: 'Pediatría' })
		});
		await expect.element(screen.getByText('Neonatóloga', { exact: true })).toBeVisible();
		await expect.element(screen.getByText('Pediatría', { exact: true })).toBeVisible();

		await screen.rerender({
			tarjeta: tarjetaDePrueba({ cargo: 'pediatría', rubro: 'Pediatría' })
		});
		await expect.element(screen.getByText('Pediatría', { exact: true })).not.toBeInTheDocument();
	});

	it('nombra la categoría de la vitrina aunque sea la única', async () => {
		const base = tarjetaDePrueba();
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({
				vitrina: {
					...base.vitrina,
					categorias: [{ id: 'k1', nombre: 'Consultas' }],
					items: [
						{
							id: 'i1',
							categoria_id: 'k1',
							titulo: 'Control de niño sano',
							descripcion: null,
							precio: null,
							precio_anterior: null,
							precio_etiqueta: null,
							campo1: null,
							campo2: null,
							campo3: null,
							campo4: null,
							destacado: false,
							imagenes: []
						}
					]
				} as never
			})
		});
		await expect.element(screen.getByRole('button', { name: 'Consultas' })).toBeVisible();
	});

	it('muestra la descripción de una certificación y la región de una ubicación', async () => {
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({
				certificaciones: [
					{
						id: 'c1',
						nombre: 'Lactancia materna',
						entidad_emisora: null,
						codigo_credencial: null,
						url_credencial: null,
						fecha_emision: null,
						fecha_expiracion: null,
						no_expira: true,
						descripcion: 'Curso de 40 horas.',
						orden: 0
					}
				] as never,
				ubicaciones: [
					{
						id: 'u1',
						nombre: 'Consultorio',
						direccion: 'Calle Sucre 10',
						ciudad: 'Tarija',
						departamento: 'Tarija',
						pais: 'Bolivia',
						maps_url: null,
						lat: null,
						lng: null,
						orden: 0,
						horarios: []
					}
				] as never
			})
		});
		await expect.element(screen.getByText('Curso de 40 horas.')).toBeVisible();
		await expect.element(screen.getByText('Tarija, Bolivia')).toBeVisible();
	});

	it('ofrece arriba los accesos rápidos que la tarjeta tiene', async () => {
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({
				ubicaciones: [
					{
						id: 'u1',
						nombre: 'Consultorio',
						direccion: 'Calle Sucre 10',
						ciudad: 'Tarija',
						departamento: null,
						pais: 'Bolivia',
						maps_url: null,
						lat: null,
						lng: null,
						orden: 0,
						horarios: []
					}
				] as never
			})
		});
		const accesos = screen.getByRole('list', { name: 'Accesos rápidos' });
		await expect
			.element(accesos.getByRole('link', { name: 'Escribir por WhatsApp' }))
			.toBeVisible();
		await expect
			.element(accesos.getByRole('link', { name: 'Llamar al +591 70000000' }))
			.toHaveAttribute('href', 'tel:+59170000000');
		await expect
			.element(accesos.getByRole('link', { name: 'Cómo llegar en Google Maps' }))
			.toBeVisible();
		// Sin correo ni agenda, no se ofrecen
		expect(accesos.getByRole('link').all()).toHaveLength(3);
	});

	it('sin la sección Contacto visible no ofrece accesos a sus datos', async () => {
		const base = tarjetaDePrueba();
		const screen = await render(TarjetaVista, {
			tarjeta: { ...base, secciones: base.secciones.filter((s) => s.clave !== 'contacto') }
		});
		await expect
			.element(screen.getByRole('list', { name: 'Accesos rápidos' }))
			.not.toBeInTheDocument();
	});

	it('recorta una presentación larga y la abre con «Leer más»', async () => {
		const texto = 'Atiendo a niños y adolescentes. '.repeat(15).trim();
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({ acerca_de_mi: texto })
		});
		const boton = screen.getByRole('button', { name: 'Leer más' });
		await expect.element(boton).toHaveAttribute('aria-expanded', 'false');
		await boton.click();
		await expect
			.element(screen.getByRole('button', { name: 'Leer menos' }))
			.toHaveAttribute('aria-expanded', 'true');
	});

	it('una presentación corta se lee entera, sin «Leer más»', async () => {
		const screen = await render(TarjetaVista, { tarjeta: tarjetaDePrueba() });
		await expect
			.element(screen.getByText('Atiendo a niños y adolescentes en Santa Cruz.'))
			.toBeVisible();
		await expect.element(screen.getByRole('button', { name: 'Leer más' })).not.toBeInTheDocument();
	});

	it('con muchos ítems la vitrina muestra los primeros y el resto con «Ver todos»', async () => {
		const base = tarjetaDePrueba();
		const items = Array.from({ length: 6 }, (_, n) => ({
			id: `i${n}`,
			categoria_id: null,
			titulo: `Servicio ${n + 1}`,
			descripcion: null,
			precio: null,
			precio_anterior: null,
			precio_etiqueta: null,
			campo1: null,
			campo2: null,
			campo3: null,
			campo4: null,
			destacado: false,
			imagenes: []
		}));
		const screen = await render(TarjetaVista, {
			tarjeta: tarjetaDePrueba({ vitrina: { ...base.vitrina, items } as never })
		});
		await expect.element(screen.getByRole('heading', { name: 'Servicio 4' })).toBeVisible();
		await expect.element(screen.getByRole('heading', { name: 'Servicio 5' })).not.toBeVisible();
		await screen.getByRole('button', { name: 'Ver todos (6)' }).click();
		await expect.element(screen.getByRole('heading', { name: 'Servicio 6' })).toBeVisible();
		await expect.element(screen.getByRole('button', { name: 'Ver menos' })).toBeVisible();
	});

	it('entrega la paleta del profesional como variables del tema', async () => {
		const screen = await render(TarjetaVista, { tarjeta: tarjetaDePrueba() });
		const raiz = screen.getByTestId('tarjeta-vista');
		await expect.element(raiz).toBeInTheDocument();
		// Las utilidades `bg-t-fondo`, `text-t-titulo`… leen estas variables (tema Salud)
		const estilo = (raiz.element() as HTMLElement).style;
		expect(estilo.getPropertyValue('--t-fondo')).toBe('#F7FBFA');
		expect(estilo.getPropertyValue('--t-primario')).toBe(tarjetaDePrueba().theme.color_primario);
	});

	it('en vista previa no se puede interactuar (es el espejo del editor)', async () => {
		const screen = await render(TarjetaVista, { tarjeta: tarjetaDePrueba(), modo: 'vista-previa' });
		await expect.element(screen.getByTestId('tarjeta-vista')).toHaveAttribute('inert');
	});

	it('en público se puede guardar el contacto', async () => {
		const screen = await render(TarjetaVista, { tarjeta: tarjetaDePrueba(), modo: 'publica' });
		await expect.element(screen.getByTestId('tarjeta-vista')).not.toHaveAttribute('inert');
		await expect.element(screen.getByRole('button', { name: /Guardar contacto/ })).toBeVisible();
	});
});
