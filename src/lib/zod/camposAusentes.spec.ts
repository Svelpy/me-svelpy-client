import { describe, expect, it } from 'vitest';
import { textoOpcional, urlHttpsOpcional, urlImagenOpcional } from './common.ts';
import { tarjetaDatosSchema, tarjetaPerfilSchema } from './tarjeta.schema.ts';

/**
 * Un campo en null dentro de un `PATCH` borra lo guardado. Si un formulario no tiene un campo, el
 * esquema no debe inventarlo como null (así se borraba «Acerca de mí» al guardar otra parte).
 */
describe('campos opcionales ausentes', () => {
	it('un texto opcional ausente sigue ausente; vacío pasa a null', () => {
		const esquema = textoOpcional('El texto', 100);
		expect(esquema.parse(undefined)).toBeUndefined();
		expect(esquema.parse('')).toBeNull();
		expect(esquema.parse('   ')).toBeNull();
		expect(esquema.parse(null)).toBeNull();
		expect(esquema.parse('  Hola ')).toBe('Hola');
	});

	it('una imagen o un enlace opcional ausente sigue ausente; vacío pasa a null', () => {
		for (const esquema of [urlImagenOpcional('La foto'), urlHttpsOpcional('El sitio')]) {
			expect(esquema.parse(undefined)).toBeUndefined();
			expect(esquema.parse('')).toBeNull();
			expect(esquema.parse('https://cdn.example.com/a.webp')).toBe(
				'https://cdn.example.com/a.webp'
			);
		}
	});

	it('los datos de la tarjeta sin «Acerca de mí» ni QR no los borran', () => {
		const validos = tarjetaDatosSchema.parse({ rubro: 'Pediatría', nombres: 'Ana' });
		expect(validos).toEqual({ rubro: 'Pediatría', nombres: 'Ana' });
		for (const campo of ['acerca_de_mi', 'qr_pago_url', 'photo_usuario_url']) {
			expect(validos).not.toHaveProperty(campo);
		}
	});

	it('Perfil manda solo sus campos, y los que vacía como null', () => {
		const validos = tarjetaPerfilSchema.parse({
			slug: 'dra-ana-perez',
			rubro: 'Pediatría',
			nombres: 'Ana',
			apellidos: '',
			cargo: 'Pediatra',
			profile_url: null
		});
		expect(validos).toMatchObject({ apellidos: null, cargo: 'Pediatra', profile_url: null });
		expect(Object.keys(validos).sort()).toEqual(
			['apellidos', 'cargo', 'nombres', 'profile_url', 'rubro', 'slug'].sort()
		);
	});
});
