import { expect, test } from '@playwright/test';
import { apiFalsa, CUENTAS, TARJETA_PUBLICA, type ApiFalsa } from '../e2e.api';
import { aviso, iniciarSesion, PNG_1X1 } from '../e2e.utils';

// Ancho de escritorio: el editor muestra el espejo del teléfono al lado del formulario
test.use({ viewport: { width: 1440, height: 900 } });

const ID = TARJETA_PUBLICA.id;
const NOMBRE = 'Dra. Ana María Pérez Quispe';

test.describe('Panel del user', () => {
	let api: ApiFalsa;

	test.beforeEach(async ({ page }) => {
		api = await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.ana);
		await expect(page.getByRole('heading', { level: 1, name: NOMBRE })).toBeVisible();
	});

	test('ve cada cambio del perfil en el espejo y guarda solo sus datos', async ({ page }) => {
		const espejo = page.locator('[data-espejo]');
		await page.getByLabel('Cargo', { exact: true }).fill('Pediatra y alergóloga');
		await expect(espejo.getByText('Pediatra y alergóloga')).toBeVisible();
		await expect(page.getByText('Vista previa con cambios sin guardar')).toBeVisible();

		await page.getByRole('button', { name: 'Guardar cambios' }).click();
		await expect(aviso(page, 'Cambios guardados')).toBeVisible();

		const [patch] = api.llamadasA('PATCH', `/tarjetas/${ID}`);
		expect(patch.cuerpo).toMatchObject({ cargo: 'Pediatra y alergóloga' });
		// Ni el slug (no lo cambia un user) ni las listas viajan con los datos
		expect(patch.cuerpo).not.toHaveProperty('slug');
		expect(patch.cuerpo).not.toHaveProperty('contactos');
		// Lo que se edita en otras partes no viaja: llegaría como null y se borraría
		for (const campo of ['acerca_de_mi', 'qr_pago_url', 'photo_usuario_url']) {
			expect(patch.cuerpo).not.toHaveProperty(campo);
		}

		await page.reload();
		await expect(page.getByLabel('Cargo', { exact: true })).toHaveValue('Pediatra y alergóloga');
	});

	test('no puede cambiar el enlace de su tarjeta', async ({ page }) => {
		await expect(page.getByText(/Para cambiarlo, escríbenos/)).toBeVisible();
		await expect(page.getByRole('textbox', { name: 'Enlace de la tarjeta' })).toHaveCount(0);
	});

	test('agrega, edita y elimina un contacto enviando la lista completa', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=contacto');
		const lista = page.getByRole('list', { name: 'Agregar contacto' });
		await expect(lista.getByRole('listitem')).toHaveCount(3);

		await page.getByRole('button', { name: 'Agregar contacto' }).click();
		const hoja = page.getByRole('dialog', { name: 'Agregar contacto' });
		await hoja.getByLabel('Número').fill('+591 71234567');
		await hoja.getByLabel('Etiqueta').fill('Emergencias');
		await hoja.getByRole('button', { name: 'Agregar', exact: true }).click();
		await expect(aviso(page, 'Contacto agregado')).toBeVisible();
		await expect(lista.getByRole('listitem')).toHaveCount(4);

		// Estado final: los 3 de antes con su id y el nuevo sin id, cada uno con su orden
		const contactos = (
			api.llamadasA('PATCH', `/tarjetas/${ID}`).at(-1)!.cuerpo as {
				contactos: { id: string | null; orden: number; created_at?: string }[];
			}
		).contactos;
		expect(contactos).toHaveLength(4);
		expect(contactos.slice(0, 3).every((c) => typeof c.id === 'string')).toBe(true);
		expect(contactos[3]).toMatchObject({ id: null, valor: '+591 71234567', orden: 3 });
		expect(contactos[0]).not.toHaveProperty('created_at');

		await lista.getByRole('button', { name: 'Editar Emergencias' }).click();
		const edicion = page.getByRole('dialog', { name: 'Editar contacto' });
		await edicion.getByLabel('Etiqueta').fill('Urgencias');
		await edicion.getByRole('button', { name: 'Guardar cambios' }).click();
		await expect(aviso(page, 'Cambios guardados')).toBeVisible();
		await expect(lista.getByText('Urgencias')).toBeVisible();

		await lista.getByRole('button', { name: 'Eliminar Urgencias' }).click();
		await page.getByRole('alertdialog').getByRole('button', { name: 'Eliminar' }).click();
		await expect(aviso(page, 'Contacto eliminado')).toBeVisible();
		await expect(lista.getByRole('listitem')).toHaveCount(3);
	});

	test('sube el QR de pago desde Contacto', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=contacto');
		await page
			.getByLabel('QR de pago')
			.setInputFiles({ name: 'qr.png', mimeType: 'image/png', buffer: PNG_1X1 });
		await expect(aviso(page, 'QR de pago guardado')).toBeVisible();
		expect(api.llamadasA('POST', '/imagenes/uploads')).toHaveLength(1);
		expect(api.llamadasA('PATCH', `/tarjetas/${ID}`).at(-1)!.cuerpo).toEqual({
			qr_pago_url: expect.stringMatching(/^https:\/\/res\.cloudinary\.com\//)
		});
	});

	test('agrega a la vitrina un servicio con foto', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=vitrina');
		await page.getByRole('button', { name: 'Agregar a la vitrina' }).click();
		const hoja = page.getByRole('dialog', { name: 'Agregar a la vitrina' });
		await hoja.getByLabel('Título').fill('Control de lactancia');
		await hoja
			.getByLabel(/^Precio/)
			.first()
			.fill('180');
		await hoja
			.getByLabel('Agregar imágenes')
			.setInputFiles({ name: 'lactancia.png', mimeType: 'image/png', buffer: PNG_1X1 });
		await expect(hoja.getByRole('button', { name: 'Quitar la imagen 1' })).toBeVisible();

		await hoja.getByRole('button', { name: 'Agregar', exact: true }).click();
		await expect(aviso(page, 'Ítem agregado')).toBeVisible();
		await expect(page.locator('[data-espejo]').getByText('Control de lactancia')).toBeVisible();

		const items = (
			api.llamadasA('PATCH', `/vitrinas/${ID}`).at(-1)!.cuerpo as {
				items: { id: string | null; titulo: string; imagenes: { url: string }[] }[];
			}
		).items;
		expect(items.at(-1)).toMatchObject({ id: null, titulo: 'Control de lactancia' });
		expect(items.at(-1)!.imagenes[0].url).toMatch(/^https:\/\/res\.cloudinary\.com\//);
	});

	test('elige un tema: se envían sus colores, y luego solo la tipografía', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=apariencia');
		await expect(page.getByText(/Usas el tema Claro/)).toBeVisible();
		await page.getByText('Natural', { exact: true }).click();
		await page.getByRole('button', { name: 'Guardar apariencia' }).click();
		await expect(aviso(page, 'Apariencia guardada')).toBeVisible();

		const [colores] = api.llamadasA('PATCH', `/tarjeta-themes/${ID}`);
		expect(colores.cuerpo).toHaveProperty('color_fondo');
		expect(colores.cuerpo).not.toHaveProperty('preset');
		expect(colores.cuerpo).not.toHaveProperty('tipografia');
		// La API lo dejó como personalizado (preset null), pero se reconoce por sus colores
		await expect(page.getByText(/Usas el tema Natural/)).toBeVisible();

		await page.getByRole('radio', { name: /Editorial\./ }).check({ force: true });
		await page.getByRole('button', { name: 'Guardar apariencia' }).click();
		await expect(aviso(page, 'Apariencia guardada').last()).toBeVisible();
		expect(api.llamadasA('PATCH', `/tarjeta-themes/${ID}`)[1].cuerpo).toEqual({ tipografia: 2 });
	});

	test('oculta una sección enviando las 8', async ({ page }) => {
		await page.getByRole('button', { name: 'Ocultar Redes en la tarjeta' }).click();
		await expect(page.getByRole('button', { name: 'Mostrar Redes en la tarjeta' })).toBeVisible();
		const secciones = (
			api.llamadasA('PATCH', `/tarjetas/${ID}`).at(-1)!.cuerpo as {
				secciones: { id: string; is_visible: boolean }[];
			}
		).secciones;
		expect(secciones).toHaveLength(8);
		expect(secciones.filter((s) => !s.is_visible)).toHaveLength(2);
	});

	test('con Pro publica o pasa a borrador desde su estado, no desde Compartir', async ({
		page
	}) => {
		const lateral = page.getByRole('complementary', { name: 'Partes de la tarjeta' });
		await expect(lateral.getByText('Publicada', { exact: true })).toBeVisible();
		await expect(lateral.getByText('Plan Pro', { exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Publicar tarjeta' })).toHaveCount(0);

		// Publicada, Compartir es solo compartir: sin aviso ni botón de pasar a borrador
		await lateral.getByRole('link', { name: 'Compartir' }).click();
		await expect(page.getByRole('heading', { name: 'Compartir' })).toBeVisible();
		await expect(page.getByText('Tu tarjeta está publicada')).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Pasar a borrador' })).toHaveCount(0);

		await lateral.getByRole('button', { name: /Publicada/ }).click();
		await page.getByRole('menuitem', { name: 'Pasar a borrador' }).click();
		const confirmar = page.getByRole('alertdialog', { name: '¿Pasar tu tarjeta a borrador?' });
		await confirmar.getByRole('button', { name: 'Pasar a borrador' }).click();
		await expect(aviso(page, 'La tarjeta pasó a borrador')).toBeVisible();

		// En borrador, Compartir invita a publicar
		await expect(page.getByText('Tu tarjeta está en borrador')).toBeVisible();
		await page.getByRole('button', { name: 'Publicar tarjeta' }).click();
		await expect(aviso(page, 'Tarjeta publicada')).toBeVisible();
		expect(api.llamadasA('POST', `/tarjetas/${ID}/despublicar`)).toHaveLength(1);
		expect(api.llamadasA('POST', `/tarjetas/${ID}/publicar`)).toHaveLength(1);
	});

	test('cambia su contraseña sin cerrar la sesión', async ({ page }) => {
		await page.goto('/panel/cuenta');
		await page.getByLabel(/^Contraseña actual/).fill('Equivocada1');
		await page.getByLabel(/^Contraseña nueva/).fill('solamenteletras');
		await page.getByLabel(/^Repite la contraseña nueva/).fill('solamenteletras');
		await page.getByRole('button', { name: 'Cambiar contraseña' }).click();
		await expect(page.getByText('La contraseña actual no es correcta.')).toBeVisible();

		await page.getByLabel(/^Contraseña actual/).fill(CUENTAS.ana.password);
		await page.getByRole('button', { name: 'Cambiar contraseña' }).click();
		await expect(aviso(page, 'Contraseña cambiada. Cerramos tus otras sesiones.')).toBeVisible();
		await expect(page).toHaveURL(/\/panel\/cuenta$/);
		expect(api.llamadasA('POST', '/auth/change-password').at(-1)!.cuerpo).toEqual({
			current_password: CUENTAS.ana.password,
			new_password: 'solamenteletras'
		});
	});
});

test.describe('Editor: llenar los datos sin cansarse', () => {
	let api: ApiFalsa;

	test.beforeEach(async ({ page }) => {
		api = await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.ana);
		await expect(page.getByRole('heading', { level: 1, name: NOMBRE })).toBeVisible();
	});

	const cuerpoDeTarjeta = () => api.llamadasA('PATCH', `/tarjetas/${ID}`).at(-1)!.cuerpo;

	test('con la empresa «Bajo el cargo» se ven su logo y su nombre', async ({ page }) => {
		const espejo = page.locator('[data-espejo]');
		await page.getByText('Bajo el cargo', { exact: true }).click();
		await expect(page.getByText('Logo y nombre juntos, debajo de tu cargo.')).toBeVisible();
		await expect(espejo.getByRole('img', { name: 'Logo de Clínica Los Andes' })).toBeVisible();
		await expect(espejo.getByText('Clínica Los Andes')).toBeVisible();

		await page.getByRole('button', { name: 'Guardar cambios' }).click();
		await expect(aviso(page, 'Cambios guardados')).toBeVisible();
		expect(cuerpoDeTarjeta()).toMatchObject({ nombre_empresa_posicion: 'abajo' });

		// Sin logo, la posición de insignia explica qué falta
		await page.getByRole('button', { name: 'Quitar Logo de la empresa' }).click();
		await page.getByText('Insignia a la derecha', { exact: true }).click();
		await expect(page.getByText(/Junto a la foto va tu logo/)).toBeVisible();
	});

	test('la barra de guardar solo aparece con cambios y permite descartarlos', async ({ page }) => {
		const guardar = page.getByRole('button', { name: 'Guardar cambios' });
		const cargo = page.getByLabel('Cargo', { exact: true });
		const antes = await cargo.inputValue();
		await expect(guardar).toHaveCount(0);

		await cargo.fill('Otro cargo');
		// Al alcance sin bajar hasta el final del formulario
		await expect(guardar).toBeInViewport();
		await page.getByRole('button', { name: 'Descartar' }).click();
		await expect(cargo).toHaveValue(antes);
		await expect(guardar).toHaveCount(0);
		expect(api.llamadasA('PATCH', `/tarjetas/${ID}`)).toHaveLength(0);
	});

	test('cambia el título de una sección y la oculta desde la misma sección', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=contacto');
		await expect(page.getByText('Con el título «Contáctame».')).toBeVisible();
		await page.getByRole('button', { name: 'Cambiar título' }).click();
		await page.getByLabel('Título de la sección').fill('Escríbeme');
		await page.getByRole('button', { name: 'Guardar título' }).click();
		await expect(aviso(page, 'Título guardado')).toBeVisible();
		await expect(page.getByText('Con el título «Escríbeme».')).toBeVisible();

		await page.getByRole('switch', { name: 'Mostrar esta sección' }).click();
		await expect(page.getByText('Sección oculta')).toBeVisible();
		const { secciones } = cuerpoDeTarjeta() as {
			secciones: { titulo: string | null; is_visible: boolean }[];
		};
		expect(secciones).toHaveLength(8);
		expect(secciones.find((s) => s.titulo === 'Escríbeme')!.is_visible).toBe(false);
	});

	test('la foto de presentación se carga en «Acerca de mí» y se ve en la tarjeta', async ({
		page
	}) => {
		const retrato = page
			.locator('[data-espejo]')
			.getByRole('img', { name: `Imagen de la presentación de ${NOMBRE}` });
		await page.goto('/panel/mi-tarjeta?seccion=acerca');
		await expect(retrato).toHaveCount(1);

		await page.getByRole('button', { name: 'Quitar Foto de presentación' }).click();
		await expect(retrato).toHaveCount(0);
		await page.getByLabel('Foto de presentación').setInputFiles({
			name: 'consultorio.png',
			mimeType: 'image/png',
			buffer: PNG_1X1
		});
		await expect(retrato).toHaveCount(1);
		await page.getByRole('button', { name: 'Guardar cambios' }).click();
		await expect(aviso(page, 'Cambios guardados')).toBeVisible();
		expect(cuerpoDeTarjeta()).toMatchObject({ photo_usuario_url: expect.any(String) });
	});

	test('agrega una red solo pegando su enlace', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=redes');
		const campo = page.getByLabel('Pega el enlace de tu perfil');
		const agregar = page.getByRole('button', { name: 'Agregar enlace' });

		await campo.fill('mi-blog.example.com');
		await agregar.click();
		await expect(page.getByText(/No reconocemos esa red/)).toBeVisible();
		expect(api.llamadasA('PATCH', `/tarjetas/${ID}`)).toHaveLength(0);

		await campo.fill('tiktok.com/@ana.pediatra');
		await agregar.click();
		await expect(aviso(page, 'Enlace de TikTok agregado')).toBeVisible();
		await expect(campo).toHaveValue('');
		const { redes } = cuerpoDeTarjeta() as { redes: Record<string, unknown>[] };
		expect(redes).toHaveLength(4);
		expect(redes[3]).toMatchObject({
			red: 'tiktok',
			url: 'https://tiktok.com/@ana.pediatra',
			username: 'ana.pediatra'
		});
	});

	test('pone el mismo horario en varios días de una vez', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=ubicacion');
		await page.getByRole('button', { name: 'Agregar ubicación' }).click();
		const hoja = page.getByRole('dialog', { name: 'Agregar ubicación' });
		await hoja.getByLabel('Dirección').fill('Calle Sucre 10');
		// De lunes a viernes vienen elegidos: se suma el sábado
		await hoja.getByRole('button', { name: 'Sábado', exact: true }).click();
		await hoja.getByRole('button', { name: 'Atiendo en dos turnos' }).click();
		await hoja.getByRole('button', { name: 'Poner este horario' }).click();
		await expect(hoja.getByText('Lunes a sábado')).toBeVisible();

		await hoja.getByRole('button', { name: 'Agregar', exact: true }).click();
		await expect(aviso(page, 'Ubicación agregada')).toBeVisible();
		const { ubicaciones } = cuerpoDeTarjeta() as {
			ubicaciones: { direccion: string; horarios: Record<string, unknown>[] }[];
		};
		const nueva = ubicaciones.at(-1)!;
		expect(nueva.direccion).toBe('Calle Sucre 10');
		expect(nueva.horarios).toHaveLength(12);
		expect(nueva.horarios.slice(0, 2)).toMatchObject([
			{ dia_semana: 1, hora_inicio: '09:00', hora_fin: '12:30' },
			{ dia_semana: 1, hora_inicio: '15:00', hora_fin: '19:00' }
		]);
	});

	test('su tarjeta siempre sale en los buscadores: no hay opción para apagarlo', async ({
		page
	}) => {
		await page.goto('/panel/mi-tarjeta?seccion=seo');
		await page.getByLabel('Título para Google').fill('Pediatra en La Paz');
		await expect(page.getByRole('switch', { name: 'Aparecer en Google' })).toHaveCount(0);
		await page.getByRole('button', { name: 'Guardar SEO' }).click();
		await expect(aviso(page, 'SEO guardado')).toBeVisible();
		const guardado = api.llamadas.filter((l) => l.metodo === 'PATCH').at(-1)!;
		expect(guardado.cuerpo).toMatchObject({ robots_index: true });
	});

	test('abre solo el grupo de colores que quiere cambiar', async ({ page }) => {
		await page.goto('/panel/mi-tarjeta?seccion=apariencia');
		const fondo = page.getByRole('textbox', { name: 'Fondo general', exact: true });
		await expect(fondo).toBeHidden();
		await page.locator('summary', { hasText: 'Fondo' }).first().click();
		await fondo.fill('#FAFAFA');
		await page.getByRole('button', { name: 'Guardar apariencia' }).click();
		await expect(aviso(page, 'Apariencia guardada')).toBeVisible();
		expect(api.llamadasA('PATCH', `/tarjeta-themes/${ID}`).at(-1)!.cuerpo).toEqual({
			color_fondo: '#FAFAFA'
		});
	});
});

test.describe('Guía para completar la tarjeta', () => {
	test('dice qué falta y lleva a donde se carga', async ({ page }) => {
		await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.nuevo);
		const lateral = page.getByRole('complementary', { name: 'Partes de la tarjeta' });
		await expect(lateral.getByText(/^\d de 9$/)).toBeVisible();
		await lateral.getByText('Completa tu tarjeta').click();
		await lateral.getByRole('link', { name: 'Preséntate en pocas líneas' }).click();
		await expect(page).toHaveURL(/\?seccion=acerca$/);

		await page.getByLabel('Tu presentación').fill('Atiendo en el centro de Cochabamba.');
		await page.getByRole('button', { name: 'Guardar cambios' }).click();
		await expect(aviso(page, 'Cambios guardados')).toBeVisible();
		await expect(lateral.getByRole('link', { name: 'Preséntate en pocas líneas' })).toHaveCount(0);
	});
});

test.describe('User sin verificar y Free', () => {
	test('el aviso pide verificar el correo y publicar explica que hace falta Pro', async ({
		page
	}) => {
		const api = await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.nuevo);
		await expect(page.getByText(/Verifica tu correo para poder publicar/)).toBeVisible();
		await expect(page.getByText('Plan Free', { exact: true })).toBeVisible();

		const publicar = page.getByRole('button', { name: 'Publicar tarjeta' });
		await publicar.click();
		await expect(publicar).toHaveAttribute('aria-expanded', 'true');
		await expect(page.getByText('Publicar es parte del plan Pro')).toBeVisible();
		await expect(page.getByRole('link', { name: 'Activar Pro por WhatsApp' })).toHaveAttribute(
			'href',
			/^https:\/\/wa\.me\//
		);
		await page.keyboard.press('Escape');
		await expect(page.getByText('Publicar es parte del plan Pro')).toHaveCount(0);
		await expect(publicar).toBeFocused();
		expect(
			api.llamadasA('POST', `/tarjetas/${api.porEmail(CUENTAS.nuevo.email)!.tarjeta!.id}/publicar`)
		).toHaveLength(0);

		await page.getByRole('button', { name: 'Reenviar enlace' }).first().click();
		await expect(aviso(page, `Enlace enviado a ${CUENTAS.nuevo.email}`)).toBeVisible();
		expect(api.llamadasA('POST', '/auth/resend-verification')).toHaveLength(1);
	});

	test('cambia su correo y queda sin verificar', async ({ page }) => {
		await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.ana);
		await page.goto('/panel/cuenta');
		await page.getByRole('button', { name: 'Cambiar', exact: true }).click();
		await page.getByLabel(/^Correo nuevo/).fill('ana.nueva@me.test');
		await page.getByRole('button', { name: 'Guardar correo' }).click();
		await expect(aviso(page, /Correo cambiado/)).toBeVisible();
		await expect(page.getByText('Sin verificar')).toBeVisible();
		await expect(page.getByText(/Verifica tu correo para poder publicar/)).toBeVisible();
	});
});

test.describe('User sin tarjeta', () => {
	test('crea su tarjeta con el formulario corto y llega al editor', async ({ page }) => {
		const api = await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.sinTarjeta);
		await expect(page.getByRole('heading', { level: 1, name: 'Creemos tu tarjeta' })).toBeVisible();

		await page.getByLabel(/^Nombres/).fill('Sofía');
		await page.getByLabel('Apellidos').fill('Arce');
		await page.getByRole('combobox', { name: /^Rubro/ }).fill('Nutrición deportiva');
		await expect(page.getByRole('textbox', { name: /^Enlace de la tarjeta/ })).toHaveValue(
			'sofia-arce'
		);
		await page.getByRole('button', { name: 'Crear tarjeta' }).click();

		await expect(page.getByRole('heading', { level: 1, name: 'Sofía Arce' })).toBeVisible();
		const [creada] = api.llamadasA('POST', '/tarjetas/');
		expect(creada.cuerpo).toMatchObject({ slug: 'sofia-arce', nombres: 'Sofía' });
		expect(creada.cuerpo).not.toHaveProperty('user_id');
	});
});

test.describe('Editor en el celular', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('abre la barra lateral como cajón, elige una sección y ve la vista previa', async ({
		page
	}) => {
		await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.nuevo);
		// Sin ?seccion= abre directo el perfil: no hay un índice de por medio
		await expect(page.getByRole('heading', { level: 2, name: 'Perfil' })).toBeVisible();
		await expect(page.getByRole('complementary', { name: 'Partes de la tarjeta' })).toBeHidden();

		await page.getByRole('button', { name: /^Perfil/ }).click();
		const cajon = page.getByRole('dialog', { name: 'Editar mi tarjeta' });
		await expect(cajon.getByRole('link', { name: 'Activar Pro', exact: true })).toBeVisible();
		await cajon.getByRole('link', { name: 'Contacto' }).click();

		await expect(page).toHaveURL(/\?seccion=contacto$/);
		await expect(cajon).toBeHidden();
		await expect(page.getByRole('heading', { level: 2, name: 'Contacto' })).toBeVisible();
		await expect(page.getByRole('button', { name: /^Contacto/ })).toBeVisible();

		// Publicar sigue a mano en la barra: con Free explica que hace falta Pro
		await page.getByRole('button', { name: 'Publicar tarjeta' }).click();
		await expect(page.getByText('Publicar es parte del plan Pro')).toBeInViewport();

		// La vista previa ocupa toda la pantalla y solo se desplaza la tarjeta
		await page.keyboard.press('Escape');
		await page.getByRole('button', { name: 'Ver mi tarjeta' }).click();
		const vista = page.getByRole('dialog', { name: 'Vista previa' });
		await expect(vista.locator('[data-espejo]')).toBeVisible();
		await expect(vista.getByText('me.svelpy.com/nuevo-perfil')).toBeVisible();
		// Al terminar de entrar ocupa toda la pantalla
		await expect(async () => {
			const caja = (await vista.boundingBox())!;
			expect([caja.x, caja.y, caja.width, caja.height].map(Math.round)).toEqual([0, 0, 390, 844]);
		}).toPass();
		const desborda = await vista.evaluate((d) => d.scrollHeight > d.clientHeight);
		expect(desborda).toBe(false);
		await vista.getByRole('button', { name: 'Cerrar la vista previa' }).click();
		await expect(vista).toBeHidden();
	});
});

test.describe('Compartir en el celular', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('publicada, el estado de la barra pasa a borrador; Compartir no lo repite', async ({
		page
	}) => {
		const api = await apiFalsa(page);
		await iniciarSesion(page, CUENTAS.ana);
		await page.goto('/panel/mi-tarjeta?seccion=compartir');
		await expect(page.getByRole('heading', { level: 2, name: 'Compartir' })).toBeVisible();
		await expect(page.getByText('Tu tarjeta está publicada')).toHaveCount(0);
		// El estado se ve una sola vez: en la barra (la caja del enlace ya no lo repite)
		await expect(
			page.getByText('Publicada', { exact: true }).filter({ visible: true })
		).toHaveCount(1);

		await page.getByRole('button', { name: /Publicada/ }).click();
		const menu = page.getByRole('menu', { name: 'Visibilidad de tu tarjeta' });
		await expect(menu).toBeInViewport({ ratio: 1 });
		await menu.getByRole('menuitem', { name: 'Pasar a borrador' }).click();
		await page
			.getByRole('alertdialog', { name: '¿Pasar tu tarjeta a borrador?' })
			.getByRole('button', { name: 'Pasar a borrador' })
			.click();
		await expect(aviso(page, 'La tarjeta pasó a borrador')).toBeVisible();
		expect(api.llamadasA('POST', `/tarjetas/${ID}/despublicar`)).toHaveLength(1);
	});
});
