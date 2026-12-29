/**
 * Guardar solo lo que el usuario tocó. La tarjeta puede cambiar mientras un formulario está abierto
 * (otra pestaña, otro dispositivo): un `PATCH` con todo el formulario volvería a escribir valores
 * viejos encima de los nuevos, y un null borraría lo guardado.
 */

/** Compara valores de formulario: primitivos por identidad, listas y objetos por contenido */
export function iguales(a: unknown, b: unknown): boolean {
	if (a === b) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
	return JSON.stringify(a) === JSON.stringify(b);
}

/** Los campos de `nuevo` que difieren de lo guardado (`actual`); lo igual no se envía */
export function soloCambios<T extends object>(nuevo: T, actual: Partial<Record<keyof T, unknown>>) {
	const cambios: Partial<T> = {};
	for (const clave of Object.keys(nuevo) as (keyof T)[]) {
		if (!iguales(nuevo[clave], actual[clave])) cambios[clave] = nuevo[clave];
	}
	return cambios;
}

/**
 * Llegaron datos frescos del servidor (`fresco`) mientras el formulario estaba abierto. Lo que el
 * usuario no tocó (igual a `base`, lo que se cargó en el formulario) toma el valor fresco; lo que
 * tocó se conserva. Devuelve los campos nuevos del formulario; `fresco` pasa a ser la base.
 */
export function rebasar<T extends object>(campos: T, base: T, fresco: T): T {
	const resultado = { ...campos };
	for (const clave of Object.keys(fresco) as (keyof T)[]) {
		if (iguales(campos[clave], base[clave])) resultado[clave] = fresco[clave];
	}
	return resultado;
}
