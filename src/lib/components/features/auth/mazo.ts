/** Tarjetas de ejemplo del mazo de acceso: personas ficticias, cada una con un tema real */
import type { TemaPreset } from '#lib/interfaces/tarjetaTheme.interface.ts';

export interface TarjetaDeMuestra {
	preset: TemaPreset;
	tipografia: number;
	iniciales: string;
	nombre: string;
	cargo: string;
	slug: string;
	/** Dibujo de la portada, propio del oficio */
	motivo: 'pulso' | 'platos' | 'lentes' | 'franjas' | 'ondas';
}

export const MAZO: TarjetaDeMuestra[] = [
	{
		preset: 'salud',
		tipografia: 1,
		iniciales: 'CR',
		nombre: 'Dra. Camila Rivas',
		cargo: 'Pediatra',
		slug: 'dra-camila-rivas',
		motivo: 'pulso'
	},
	{
		preset: 'calido',
		tipografia: 2,
		iniciales: 'DS',
		nombre: 'Diego Salas',
		cargo: 'Chef a domicilio',
		slug: 'chef-diego-salas',
		motivo: 'platos'
	},
	{
		preset: 'creativo',
		tipografia: 4,
		iniciales: 'MO',
		nombre: 'Mariana Ortiz',
		cargo: 'Fotógrafa de eventos',
		slug: 'mariana-ortiz',
		motivo: 'lentes'
	},
	{
		preset: 'energia',
		tipografia: 6,
		iniciales: 'LM',
		nombre: 'Luis Mamani',
		cargo: 'Entrenador personal',
		slug: 'luis-mamani',
		motivo: 'franjas'
	},
	{
		preset: 'belleza',
		tipografia: 5,
		iniciales: 'SM',
		nombre: 'Sofía Méndez',
		cargo: 'Estilista',
		slug: 'sofia-mendez',
		motivo: 'ondas'
	}
];

/** Dibujo de portada para cada tema, también los que no salen en el mazo */
export const MOTIVOS: Record<TemaPreset, TarjetaDeMuestra['motivo']> = {
	claro: 'ondas',
	oscuro: 'franjas',
	elegante: 'lentes',
	salud: 'pulso',
	corporativo: 'franjas',
	calido: 'platos',
	natural: 'ondas',
	belleza: 'ondas',
	creativo: 'lentes',
	energia: 'franjas'
};
