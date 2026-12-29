import { usuarioService } from '#lib/services/index.ts';
import type { PageLoad } from './$types';

/**
 * Sin `?cuenta=` se da de alta la cuenta con su tarjeta. Con él (desde una cuenta que quedó sin
 * tarjeta) se crea solo la tarjeta.
 */
export const load: PageLoad = ({ url }) => {
	const id = url.searchParams.get('cuenta');
	return { cuenta: id ? usuarioService.obtener(id) : null };
};
