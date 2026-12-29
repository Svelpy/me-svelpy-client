import type { Component } from 'svelte';
import { DeviceDesktopIcon, MoonIcon, SunIcon } from '#lib/icons/outline/index.ts';
import type { ModoColor } from '#lib/stores/temaUi.ts';

/** Los tres modos de color, en el orden en que se ofrecen en el menú de perfil y en el login */
export const OPCIONES_TEMA: {
	valor: ModoColor;
	label: string;
	icon: Component<{ class?: string }>;
}[] = [
	{ valor: 'claro', label: 'Claro', icon: SunIcon },
	{ valor: 'oscuro', label: 'Oscuro', icon: MoonIcon },
	{ valor: 'sistema', label: 'Como el sistema', icon: DeviceDesktopIcon }
];
