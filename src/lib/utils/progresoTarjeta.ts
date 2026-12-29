import type { SeccionClave, TarjetaCompleta } from '#lib/interfaces/index.ts';

/** Lo que hace que una tarjeta se vea completa, y dónde se carga cada cosa */
export interface PasoTarjeta {
	texto: string;
	/** Parte del editor donde se resuelve */
	panel: 'perfil' | SeccionClave;
	hecho: boolean;
}

const visible = (lista: { is_visible: boolean }[]) => lista.some((fila) => fila.is_visible);

/**
 * Los pasos de una tarjeta. Una sección que su dueño ocultó no cuenta: no la quiere en su tarjeta.
 * Lo opcional de verdad (formación, certificaciones, empresa) no entra.
 */
export function pasosDeTarjeta(tarjeta: TarjetaCompleta): PasoTarjeta[] {
	const ocultas = new Set(tarjeta.secciones.filter((s) => !s.is_visible).map((s) => s.clave));
	const pasos: PasoTarjeta[] = [
		{ texto: 'Sube tu foto de perfil', panel: 'perfil', hecho: !!tarjeta.profile_url },
		{ texto: 'Agrega una portada', panel: 'perfil', hecho: !!tarjeta.cover_url },
		{ texto: 'Escribe tu cargo', panel: 'perfil', hecho: !!tarjeta.cargo },
		{ texto: 'Preséntate en pocas líneas', panel: 'acerca', hecho: !!tarjeta.acerca_de_mi },
		{
			texto: 'Deja un teléfono o un correo',
			panel: 'contacto',
			hecho: visible(tarjeta.contactos.filter((c) => c.tipo !== 'website'))
		},
		{
			texto: 'Muestra un servicio o producto',
			panel: 'vitrina',
			hecho: visible(tarjeta.vitrina.items)
		},
		{
			texto: 'Di dónde atiendes y en qué horario',
			panel: 'ubicacion',
			hecho: visible(tarjeta.ubicaciones.filter((u) => u.horarios.length > 0))
		},
		{ texto: 'Enlaza una red social', panel: 'redes', hecho: visible(tarjeta.redes) },
		{ texto: 'Responde una pregunta frecuente', panel: 'faq', hecho: visible(tarjeta.faqs) }
	];
	return pasos.filter((paso) => paso.panel === 'perfil' || !ocultas.has(paso.panel));
}
