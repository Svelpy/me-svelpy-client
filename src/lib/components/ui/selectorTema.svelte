<!--
	Selector de tema compacto para las pantallas sin menú de perfil (landing, login, registro,
	correo): un solo botón con el ícono del modo elegido que abre un menú corto con los tres modos.
-->
<script lang="ts">
	import type { DropdownOption } from '#lib/interfaces/index.ts';
	import { modoColor } from '#lib/stores/temaUi.ts';
	import { cn } from '#lib/utils/cn.ts';
	import DropdownMenu from './dropdownMenu.svelte';
	import { OPCIONES_TEMA } from './opcionesTema.ts';

	interface Props {
		class?: string;
	}

	let { class: className }: Props = $props();

	let abierto = $state(false);
	let disparador = $state<HTMLButtonElement>();

	const actual = $derived(OPCIONES_TEMA.find((o) => o.valor === $modoColor) ?? OPCIONES_TEMA[2]);
	const opciones = $derived<DropdownOption[]>(
		OPCIONES_TEMA.map((o) => ({
			id: o.valor,
			label: o.label,
			icon: o.icon,
			checked: $modoColor === o.valor,
			action: () => modoColor.set(o.valor)
		}))
	);
</script>

<button
	bind:this={disparador}
	type="button"
	aria-haspopup="menu"
	aria-expanded={abierto}
	aria-label="Tema: {actual.label}"
	title="Cambiar el tema"
	onclick={() => (abierto = !abierto)}
	class={cn(
		'grid size-9 place-items-center rounded-full text-light-two_d transition-colors hover:bg-light-one_d hover:text-light-two focus-visible:outline-2 focus-visible:outline-light-three dark:text-dark-two_d dark:hover:bg-dark-one_d dark:hover:text-dark-two dark:focus-visible:outline-dark-three',
		abierto && 'bg-light-one_d text-light-two dark:bg-dark-one_d dark:text-dark-two',
		className
	)}
>
	<actual.icon class="size-[1.125rem]" />
</button>

<DropdownMenu
	bind:isOpen={abierto}
	options={opciones}
	width={200}
	triggerElement={disparador}
	label="Tema"
/>
