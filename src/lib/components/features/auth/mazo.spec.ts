import { describe, expect, it } from 'vitest';
import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
import { tipografiaPorId } from '#lib/config/tipografiasTarjeta.config.ts';
import { valoresDeRubro } from '#lib/config/rubros.config.ts';
import { GIRO, MAZO, tarjetaDeMuestra } from './mazo.ts';

describe('MAZO', () => {
	it('son cinco tarjetas públicas, cada una con un tema y una tipografía reales', () => {
		expect(MAZO).toHaveLength(5);
		expect(new Set(MAZO.map((t) => t.slug)).size).toBe(5);
		expect(new Set(MAZO.map((t) => t.theme.color_primario)).size).toBe(5);
		for (const tarjeta of MAZO) {
			const preset = Object.values(TEMAS_TARJETA).find(
				(tema) => tema.colores.color_primario === tarjeta.theme.color_primario
			);
			expect(preset, tarjeta.slug).toBeDefined();
			expect(tarjeta.theme).toMatchObject(preset!.colores);
			expect(tipografiaPorId(tarjeta.theme.tipografia).id).toBe(tarjeta.theme.tipografia);
			expect(tarjeta.secciones).toHaveLength(8);
		}
	});

	it('tienen lo que llena la parte de arriba de una tarjeta: cargo y contactos para los accesos', () => {
		for (const tarjeta of MAZO) {
			expect(tarjeta.cargo, tarjeta.slug).toBeTruthy();
			expect(
				tarjeta.contactos.some((c) => c.is_wpp),
				tarjeta.slug
			).toBe(true);
		}
	});

	it('no se indexan ni llevan fotos o enlaces de personas reales', () => {
		for (const tarjeta of MAZO) {
			expect(tarjeta.seo.robots_index).toBe(false);
			expect(tarjeta.profile_url).toBeNull();
			expect(tarjeta.cover_url).toBeNull();
			for (const c of tarjeta.contactos.filter((c) => c.tipo === 'email')) {
				expect(c.valor).toMatch(/@ejemplo\.com$/);
			}
		}
	});
});

describe('tarjetaDeMuestra', () => {
	it('lo que no se indica queda vacío, como en una tarjeta recién creada', () => {
		const tarjeta = tarjetaDeMuestra({
			preset: 'claro',
			tipografia: 1,
			datos: { slug: 'tu-nombre', rubro: 'Diseño', nombres: 'Ana' }
		});
		expect(tarjeta).toMatchObject({
			slug: 'tu-nombre',
			nombres: 'Ana',
			apellidos: null,
			cargo: null,
			contactos: [],
			ubicaciones: [],
			theme: { ...TEMAS_TARJETA.claro.colores, tipografia: 1 }
		});
		expect(tarjeta.vitrina.items).toEqual([]);
	});
});

describe('GIRO', () => {
	it('cada tarjeta lleva el tema y la tipografía con que nace en su rubro', () => {
		expect(GIRO).toHaveLength(5);
		for (const tarjeta of GIRO) {
			const { preset, tipografia } = valoresDeRubro(tarjeta.rubro);
			expect(tarjeta.theme, tarjeta.rubro).toMatchObject(TEMAS_TARJETA[preset].colores);
			expect(tarjeta.theme.tipografia, tarjeta.rubro).toBe(tipografia);
		}
	});

	it('entre el mazo y el giro se ven los diez temas', () => {
		const primarios = new Set([...MAZO, ...GIRO].map((t) => t.theme.color_primario));
		const todos = new Set(Object.values(TEMAS_TARJETA).map((t) => t.colores.color_primario));
		expect(primarios).toEqual(todos);
	});
});
