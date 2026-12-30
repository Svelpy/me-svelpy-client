import { describe, expect, it } from 'vitest';
import { extensionQr, LADO_QR, MARGEN_QR, medidasQr } from './qrImagen.ts';

describe('medidasQr', () => {
	it('usa módulos enteros y llega al menos a 1024 px con el margen', () => {
		// Un QR de 33 módulos (versión 4) más 4 de margen a cada lado = 41
		const { modulo, lado } = medidasQr(33);
		expect(Number.isInteger(modulo)).toBe(true);
		expect(lado).toBe(modulo * (33 + MARGEN_QR * 2));
		expect(lado).toBeGreaterThanOrEqual(LADO_QR);
		expect(lado - LADO_QR).toBeLessThan(33 + MARGEN_QR * 2);
	});

	it('respeta otro lado y otro margen', () => {
		expect(medidasQr(21, 100, 2)).toEqual({ modulo: 4, lado: 100 });
	});
});

describe('extensionQr', () => {
	it('webp solo cuando el navegador entregó WebP; si no, png', () => {
		expect(extensionQr('image/webp')).toBe('webp');
		expect(extensionQr('image/png')).toBe('png');
	});
});
