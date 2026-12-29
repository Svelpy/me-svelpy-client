<!--
	El estado de la tarjeta del user (Publicada / Borrador) es también donde se cambia: al tocarlo
	abre un menú con lo que se puede hacer. Así Compartir queda para compartir y pasar a borrador,
	que se hace poco, no ocupa espacio en ninguna página. Pasar a borrador pide confirmación porque
	el enlace y el QR que ya repartió dejan de mostrar la tarjeta.
	Sin nada que hacer (borrador que no se puede publicar), es solo la insignia: el aviso de Compartir
	explica qué falta.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { DropdownMenu, ModalConfirm } from '#lib/components/ui/index.ts';
	import {
		ChevronDownIcon,
		ExternalLinkIcon,
		EyeIcon,
		EyeOffIcon
	} from '#lib/icons/outline/index.ts';
	import type { DropdownItem } from '#lib/interfaces/index.ts';
	import EstadoPublicacion from '../panel/estadoPublicacion.svelte';

	interface Props {
		publicada: boolean;
		/** Si se puede publicar ahora (nada lo impide) */
		puedePublicar: boolean;
		slug: string;
		publicando?: boolean;
		onPublicar: () => Promise<void> | void;
		onDespublicar: () => Promise<void> | void;
		/** Borde del botón con el que se alinea el menú (en la barra lateral, `start`) */
		align?: 'start' | 'end';
	}

	let {
		publicada,
		puedePublicar,
		slug,
		publicando = false,
		onPublicar,
		onDespublicar,
		align = 'end'
	}: Props = $props();

	let abierto = $state(false);
	let confirmando = $state(false);
	let disparador = $state<HTMLButtonElement>();

	const conMenu = $derived(publicada || puedePublicar);

	const opciones = $derived.by<DropdownItem[]>(() =>
		publicada
			? [
					{
						id: 'abrir',
						label: 'Abrir mi tarjeta',
						icon: ExternalLinkIcon,
						action: () => window.open(resolve('/[slug]', { slug }), '_blank', 'noopener')
					},
					{
						id: 'borrador',
						label: 'Pasar a borrador',
						icon: EyeOffIcon,
						action: () => (confirmando = true),
						divider: true
					}
				]
			: [{ id: 'publicar', label: 'Publicar tarjeta', icon: EyeIcon, action: () => onPublicar() }]
	);

	async function confirmarBorrador() {
		await onDespublicar();
		confirmando = false;
		disparador?.focus();
	}
</script>

{#if conMenu}
	<button
		bind:this={disparador}
		type="button"
		aria-haspopup="menu"
		aria-expanded={abierto}
		disabled={publicando}
		onclick={() => (abierto = !abierto)}
		class="group inline-flex shrink-0 items-center rounded-full transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-three disabled:cursor-wait disabled:opacity-60 dark:hover:brightness-110 dark:focus-visible:outline-dark-three"
	>
		<EstadoPublicacion {publicada} class="pr-1.5">
			<ChevronDownIcon class="size-3.5 transition-transform {abierto ? 'rotate-180' : ''}" />
		</EstadoPublicacion>
		<span class="sr-only">: cambiar quién ve tu tarjeta</span>
	</button>

	<DropdownMenu
		bind:isOpen={abierto}
		options={opciones}
		width={240}
		{align}
		triggerElement={disparador}
		label="Visibilidad de tu tarjeta"
		descripcion={publicada
			? 'Cualquiera con tu enlace o tu QR la ve.'
			: 'Solo tú la ves. Publícala para que tu enlace y tu QR funcionen.'}
	/>

	<ModalConfirm
		isOpen={confirmando}
		title="¿Pasar tu tarjeta a borrador?"
		message="Tu enlace y tu QR dejarán de mostrarla hasta que la vuelvas a publicar. No se borra nada."
		confirmLabel="Pasar a borrador"
		variant="primary"
		loading={publicando}
		onConfirm={confirmarBorrador}
		onCancel={() => {
			confirmando = false;
			disparador?.focus();
		}}
	/>
{:else}
	<EstadoPublicacion {publicada} />
{/if}
