import { tarjetaService, usuarioService } from '#lib/services/index.ts';

/** La tarjeta completa (con theme, SEO y vitrina) y su dueño (plan, verificación, estado) */
export async function cargarTarjetaYCuenta(id: string) {
	const tarjeta = await tarjetaService.obtenerCompleta(id);
	const cuenta = await usuarioService.obtener(tarjeta.user_id);
	return { tarjeta, cuenta };
}
