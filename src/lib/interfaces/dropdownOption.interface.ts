import type { Component } from 'svelte';

export interface DropdownOption {
	id: string;
	icon?: Component<{ class?: string }>;
	label: string;
	action?: () => void;
	divider?: boolean;
	disabled?: boolean;
	/** Opción de un grupo de una sola elección (`menuitemradio`): `true` la marca como la elegida */
	checked?: boolean;
}

/**
 * Una fila del menú con una elección compacta entre pocos valores (p. ej. el tema): sus opciones
 * son `menuitemradio` con ícono, y elegir una no cierra el menú, así se ve el cambio al instante.
 */
export interface DropdownSegmentos {
	id: string;
	tipo: 'segmentos';
	label: string;
	opciones: { valor: string; label: string; icon: Component<{ class?: string }> }[];
	valor: string;
	alElegir: (valor: string) => void;
	divider?: boolean;
}

export type DropdownItem = DropdownOption | DropdownSegmentos;
