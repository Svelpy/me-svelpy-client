import { create } from 'qrcode/lib/core/qrcode.js';

/**
 * El QR de una tarjeta como imagen para descargar (WebP, o PNG donde el navegador no codifica
 * WebP). Un SVG descargado no sirve: la galería del celular no lo abre y queda con fondo
 * transparente, así que muchos lectores no lo leen.
 */

/** Zona en blanco alrededor, en módulos: la que pide la norma del QR */
export const MARGEN_QR = 4;

/** Lado mínimo del archivo, en píxeles */
export const LADO_QR = 1024;

/**
 * Tamaño entero de cada módulo (sin bordes borrosos) para que la imagen, con su margen, mida al
 * menos `ladoMinimo`.
 */
export function medidasQr(
	modulos: number,
	ladoMinimo = LADO_QR,
	margen = MARGEN_QR
): { modulo: number; lado: number } {
	const total = modulos + margen * 2;
	const modulo = Math.ceil(ladoMinimo / total);
	return { modulo, lado: modulo * total };
}

/** Extensión del archivo según el formato que de verdad entregó el navegador */
export function extensionQr(tipo: string): 'webp' | 'png' {
	return tipo === 'image/webp' ? 'webp' : 'png';
}

/** Dibuja el QR negro sobre blanco y lo entrega como WebP (o PNG si no hay WebP) */
export async function qrComoImagen(valor: string): Promise<Blob> {
	const { modules } = create(valor, { errorCorrectionLevel: 'M' });
	const { modulo, lado } = medidasQr(modules.size);

	const lienzo = document.createElement('canvas');
	lienzo.width = lienzo.height = lado;
	const contexto = lienzo.getContext('2d');
	if (!contexto) throw new Error('No se pudo preparar la imagen del QR');

	contexto.fillStyle = '#ffffff';
	contexto.fillRect(0, 0, lado, lado);
	contexto.fillStyle = '#000000';
	for (let fila = 0; fila < modules.size; fila++) {
		for (let columna = 0; columna < modules.size; columna++) {
			if (modules.get(fila, columna)) {
				contexto.fillRect(
					(columna + MARGEN_QR) * modulo,
					(fila + MARGEN_QR) * modulo,
					modulo,
					modulo
				);
			}
		}
	}

	const comoBlob = (tipo: string) =>
		new Promise<Blob | null>((resolve) => lienzo.toBlob(resolve, tipo, 1));
	const imagen = (await comoBlob('image/webp')) ?? (await comoBlob('image/png'));
	if (!imagen) throw new Error('No se pudo preparar la imagen del QR');
	return imagen;
}
