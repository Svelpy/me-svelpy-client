import { describe, expect, it } from 'vitest';
import { tarjetaCompletaDePrueba } from '#lib/components/features/tarjeta/tarjetaDePrueba.ts';
import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
import { cambiosDeTema, presetCoincidente, temaAlCambiarRubro } from './temaTarjeta.ts';

const guardado = tarjetaCompletaDePrueba().theme;

describe('presetCoincidente', () => {
	it('reconoce el preset aunque la API lo haya dejado en null', () => {
		expect(presetCoincidente({ ...TEMAS_TARJETA.natural.colores, preset: null })).toBe('natural');
	});

	it('no distingue mayúsculas en los hex', () => {
		const colores = { ...TEMAS_TARJETA.claro.colores };
		colores.color_fondo = colores.color_fondo.toLowerCase();
		expect(presetCoincidente(colores)).toBe('claro');
	});

	it('con un color propio es personalizado', () => {
		expect(
			presetCoincidente({ ...TEMAS_TARJETA.claro.colores, color_primario: '#123456', preset: null })
		).toBeNull();
	});
});

describe('cambiosDeTema', () => {
	it('cambiar solo la tipografía envía solo la tipografía', () => {
		expect(cambiosDeTema(guardado, { ...guardado, tipografia: 4 })).toEqual({ tipografia: 4 });
	});

	it('elegir otro preset envía sus valores distintos, nada más', () => {
		const cambios = cambiosDeTema(guardado, {
			...TEMAS_TARJETA.oscuro.colores,
			tipografia: guardado.tipografia
		});
		expect(cambios).not.toHaveProperty('tipografia');
		expect(cambios.color_fondo).toBe(TEMAS_TARJETA.oscuro.colores.color_fondo);
		expect(cambios).not.toHaveProperty('preset');
	});

	it('sin cambios no hay nada que enviar', () => {
		expect(cambiosDeTema(guardado, { ...guardado })).toEqual({});
	});
});

describe('temaAlCambiarRubro', () => {
	// La tarjeta de prueba tiene el tema Salud con la tipografía 1, el de Medicina general
	it('si el tema seguía siendo el del rubro anterior, pasa al del nuevo con su tipografía', () => {
		const sugerencia = temaAlCambiarRubro(guardado, 'Medicina general', 'Salón de belleza');
		expect(sugerencia?.modo).toBe('aplicar');
		expect(sugerencia?.preset).toBe('belleza');
		expect(sugerencia?.cambios).toMatchObject({
			color_primario: TEMAS_TARJETA.belleza.colores.color_primario,
			tipografia: 7
		});
	});

	it('si la persona eligió otro tema, solo lo ofrece', () => {
		const elegido = { ...guardado, preset: 'oscuro' as const, ...TEMAS_TARJETA.oscuro.colores };
		expect(temaAlCambiarRubro(elegido, 'Medicina general', 'Salón de belleza')?.modo).toBe(
			'ofrecer'
		);
		const otraLetra = { ...guardado, tipografia: 5 };
		expect(temaAlCambiarRubro(otraLetra, 'Medicina general', 'Salón de belleza')?.modo).toBe(
			'ofrecer'
		);
		const colorPropio = { ...guardado, preset: null, color_primario: '#123456' };
		expect(temaAlCambiarRubro(colorPropio, 'Medicina general', 'Salón de belleza')?.modo).toBe(
			'ofrecer'
		);
	});

	it('no sugiere nada si el rubro nuevo pide el mismo tema o ya lo tiene', () => {
		expect(temaAlCambiarRubro(guardado, 'Medicina general', 'Cardiología')).toBeNull();
		const yaBelleza = {
			...guardado,
			preset: 'belleza' as const,
			tipografia: 7,
			...TEMAS_TARJETA.belleza.colores
		};
		expect(temaAlCambiarRubro(yaBelleza, 'Medicina general', 'Salón de belleza')).toBeNull();
	});
});
