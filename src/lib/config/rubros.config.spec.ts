import { describe, expect, it } from 'vitest';
import { TEMA_PRESETS } from './temasTarjeta.config.ts';
import { esTipografiaValida } from './tipografiasTarjeta.config.ts';
import {
	buscarRubro,
	ejemploEtiquetaTelefono,
	ejemploNombreUbicacion,
	GRUPOS_RUBRO,
	normalizarTexto,
	RUBRO_GENERICO,
	RUBROS,
	RUBROS_DESTACADOS,
	schemaDeRubro,
	sugerenciasDeRubro,
	valoresDeRubro
} from './rubros.config.ts';

describe('lista de rubros', () => {
	it('no repite nombres, ni aunque cambien tildes o mayúsculas', () => {
		const nombres = RUBROS.map((rubro) => normalizarTexto(rubro.nombre));
		expect(new Set(nombres).size).toBe(nombres.length);
		expect(new Set(GRUPOS_RUBRO.map((g) => g.id)).size).toBe(GRUPOS_RUBRO.length);
	});

	it('cada rubro sugiere un tema, una tipografía y un tipo de Schema.org que existen', () => {
		for (const rubro of RUBROS) {
			expect(TEMA_PRESETS, rubro.nombre).toContain(rubro.preset);
			expect(esTipografiaValida(rubro.tipografia), rubro.nombre).toBe(true);
			expect(rubro.schema, rubro.nombre).toMatch(/^[A-Z][A-Za-z]+$/);
			expect(rubro.tituloVitrina.trim(), rubro.nombre).not.toBe('');
		}
	});

	it('la lista sin escribir muestra rubros de todos los grupos, sin repetir', () => {
		const grupos = new Set(RUBROS_DESTACADOS.map((rubro) => rubro.grupo));
		expect([...grupos]).toEqual(GRUPOS_RUBRO.map((grupo) => grupo.nombre));
		expect(new Set(RUBROS_DESTACADOS).size).toBe(RUBROS_DESTACADOS.length);
		// Cabe en la lista sin que un grupo tape a los demás
		expect(RUBROS_DESTACADOS.length).toBeLessThanOrEqual(80);
		for (const grupo of grupos) {
			expect(RUBROS_DESTACADOS.filter((r) => r.grupo === grupo).length, grupo).toBeLessThanOrEqual(
				3
			);
		}
	});

	it('incluye rubros comunes como inmobiliaria, belleza y los genéricos', () => {
		for (const nombre of ['Inmobiliaria', 'Salón de belleza', 'Profesional independiente']) {
			expect(buscarRubro(nombre)?.nombre).toBe(nombre);
		}
		expect(schemaDeRubro('Salón de belleza')).toBe('BeautySalon');
		expect(schemaDeRubro('Bienes raíces')).toBe('RealEstateAgent');
	});
});

describe('búsqueda de rubros', () => {
	it('encuentra el rubro sin importar tildes ni mayúsculas', () => {
		expect(buscarRubro('pediatria')?.nombre).toBe('Pediatría');
		expect(buscarRubro('  ODONTOLOGÍA ')?.nombre).toBe('Odontología');
		expect(buscarRubro('')).toBeUndefined();
	});

	it('sugiere primero los que empiezan con lo escrito', () => {
		const sugerencias = sugerenciasDeRubro('abo');
		expect(sugerencias.length).toBeGreaterThan(0);
		expect(normalizarTexto(sugerencias[0].nombre).startsWith('abo')).toBe(true);
		expect(sugerenciasDeRubro('', 5)).toHaveLength(5);
	});

	it('un rubro escrito a mano usa los valores genéricos', () => {
		expect(valoresDeRubro('Restauración de pianos')).toEqual(RUBRO_GENERICO);
		expect(schemaDeRubro('Pediatría')).toBe('Physician');
		expect(schemaDeRubro(null)).toBe('ProfessionalService');
	});
});

describe('ejemplos de los campos según el rubro', () => {
	it('cada rubro trae ejemplos de su grupo, o los suyos', () => {
		expect(valoresDeRubro('Abogacía').ejemploCargo).toBe('Abogada civil y de familia');
		expect(valoresDeRubro('Abogacía').ejemploPregunta).not.toMatch(/médic/i);
		expect(valoresDeRubro('Pediatría').ejemploCargo).toBe('Pediatra y neonatóloga');
	});

	it('un rubro fuera del catálogo usa ejemplos genéricos', () => {
		expect(valoresDeRubro('Restauración de pianos').ejemploCargo).toBe(RUBRO_GENERICO.ejemploCargo);
		expect(ejemploNombreUbicacion('Restauración de pianos')).toBe('Oficina Norte');
		expect(ejemploEtiquetaTelefono(null)).toBe('Celular, Oficina…');
	});

	it('el teléfono y la ubicación nombran el lugar del rubro, no un consultorio', () => {
		expect(ejemploEtiquetaTelefono('Salón de belleza')).toBe('Celular, Salón…');
		expect(ejemploNombreUbicacion('Salón de belleza')).toBe('Salón Norte');
		expect(ejemploNombreUbicacion('Taller mecánico')).toBe('Taller Norte');
		expect(ejemploNombreUbicacion('Pediatría')).toBe('Consultorio Norte');
		expect(ejemploNombreUbicacion('Veterinaria')).toBe('Clínica Norte');
		const fueraDeSalud = RUBROS.filter(
			(rubro) => !['Salud', 'Salud mental y bienestar'].includes(rubro.grupo)
		);
		for (const rubro of fueraDeSalud) {
			expect(rubro.ejemploLugar, rubro.nombre).not.toMatch(/consultorio/i);
		}
	});
});
