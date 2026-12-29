import { describe, expect, it } from 'vitest';
import { tarjetaCompletaDePrueba } from '#lib/components/features/tarjeta/tarjetaDePrueba.ts';
import { pasosDeTarjeta } from './progresoTarjeta.ts';

const pendientes = (tarjeta: ReturnType<typeof tarjetaCompletaDePrueba>) =>
	pasosDeTarjeta(tarjeta)
		.filter((paso) => !paso.hecho)
		.map((paso) => paso.panel);

describe('pasosDeTarjeta', () => {
	it('marca lo cargado y deja pendiente lo que falta', () => {
		expect(pendientes(tarjetaCompletaDePrueba())).toEqual([
			'perfil',
			'perfil',
			'vitrina',
			'ubicacion',
			'redes'
		]);
	});

	it('no pide lo de una sección que su dueño ocultó', () => {
		const base = tarjetaCompletaDePrueba();
		const secciones = base.secciones.map((s) =>
			s.clave === 'vitrina' || s.clave === 'redes' ? { ...s, is_visible: false } : s
		);
		expect(pendientes({ ...base, secciones })).toEqual(['perfil', 'perfil', 'ubicacion']);
	});

	it('una ubicación sin horarios o un contacto oculto no completan su paso', () => {
		const base = tarjetaCompletaDePrueba();
		const contactos = base.contactos.map((c) => ({ ...c, is_visible: false }));
		expect(pendientes({ ...base, contactos })).toContain('contacto');
	});
});
