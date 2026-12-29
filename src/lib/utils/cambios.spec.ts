import { describe, expect, it } from 'vitest';
import { iguales, rebasar, soloCambios } from './cambios.ts';

describe('soloCambios', () => {
	it('deja solo los campos que difieren de lo guardado', () => {
		const guardado = { cargo: 'Pediatra', acerca_de_mi: 'Hola', qr_pago_url: 'https://x/qr.png' };
		expect(soloCambios({ cargo: 'Alergóloga', acerca_de_mi: 'Hola' }, guardado)).toEqual({
			cargo: 'Alergóloga'
		});
	});

	it('un null solo viaja si es un cambio (borrar a propósito)', () => {
		expect(soloCambios({ apellidos: null }, { apellidos: 'Pérez' })).toEqual({ apellidos: null });
		expect(soloCambios({ apellidos: null }, { apellidos: null })).toEqual({});
	});

	it('compara listas por contenido', () => {
		expect(soloCambios({ campos: ['a', 'b'] }, { campos: ['a', 'b'] })).toEqual({});
		expect(soloCambios({ campos: ['a', 'c'] }, { campos: ['a', 'b'] })).toEqual({
			campos: ['a', 'c']
		});
	});
});

describe('rebasar', () => {
	it('lo que no se tocó toma el valor fresco y lo tocado se conserva', () => {
		const base = { cargo: 'Pediatra', texto: 'Viejo', foto: null as string | null };
		const campos = { ...base, cargo: 'Alergóloga' };
		const fresco = { cargo: 'Pediatra', texto: 'Escrito en el teléfono', foto: 'https://x/f.png' };
		expect(rebasar(campos, base, fresco)).toEqual({
			cargo: 'Alergóloga',
			texto: 'Escrito en el teléfono',
			foto: 'https://x/f.png'
		});
	});

	it('sin nada tocado el formulario queda igual a lo fresco', () => {
		const base = { a: '1', b: ['x'] };
		const fresco = { a: '2', b: ['y'] };
		expect(rebasar({ ...base, b: [...base.b] }, base, fresco)).toEqual(fresco);
	});

	it('iguales compara primitivos y listas', () => {
		expect(iguales('a', 'a')).toBe(true);
		expect(iguales(null, '')).toBe(false);
		expect(iguales(['a'], ['a'])).toBe(true);
	});
});
