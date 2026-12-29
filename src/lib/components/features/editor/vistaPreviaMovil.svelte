<!--
	La vista previa en el celular: a pantalla completa y sin el marco de teléfono (la pantalla ya es
	el teléfono). Una barra fina arriba para cerrar y decir qué se está viendo; debajo, la tarjeta
	con el único desplazamiento. El botón flotante de la tarjeta queda fijo, como en la real.
-->
<script lang="ts">
	import TarjetaVista from '../tarjeta/tarjetaVista.svelte';
	import { XIcon } from '#lib/icons/outline/index.ts';
	import type { TarjetaPublica } from '#lib/interfaces/index.ts';
	import { DOMINIO_PUBLICO } from '#lib/utils/urlPublica.ts';

	interface Props {
		open: boolean;
		onClose: () => void;
		/** La forma pública (`aPublica`): lo que se publicaría tal cual */
		tarjeta: TarjetaPublica;
		sinGuardar?: boolean;
	}

	let { open, onClose, tarjeta, sinGuardar = false }: Props = $props();

	const id = $props.id();
	let dialog = $state<HTMLDialogElement>();

	// <dialog> nativo: foco atrapado, Escape y el resto de la página inerte
	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});

	// La página de fondo no se desplaza: el único scroll es el de la tarjeta
	$effect(() => {
		if (!open) return;
		const { overflow } = document.documentElement.style;
		document.documentElement.style.overflow = 'hidden';
		return () => {
			document.documentElement.style.overflow = overflow;
		};
	});

	function handleCancel(event: Event) {
		event.preventDefault();
		onClose();
	}
</script>

<dialog
	bind:this={dialog}
	aria-labelledby="{id}-titulo"
	oncancel={handleCancel}
	class="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-light-one p-0 text-light-two transition-[translate,opacity] duration-300 ease-out backdrop:bg-light-black/50 motion-reduce:transition-none dark:bg-dark-one dark:text-dark-two starting:translate-y-6 starting:opacity-0"
>
	<!-- Solo mientras está abierta: si no, la página carga dos tarjetas completas -->
	{#if open}
		<div class="flex h-full flex-col">
			<header
				class="flex h-14 shrink-0 items-center gap-2 border-b border-light-four/40 px-2 pt-[env(safe-area-inset-top)] dark:border-dark-one_d"
			>
				<button
					type="button"
					onclick={onClose}
					aria-label="Cerrar la vista previa"
					class="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-light-two transition-colors hover:bg-light-one_d focus-visible:outline-2 focus-visible:outline-light-three active:scale-90 dark:text-dark-two dark:hover:bg-dark-one_d dark:focus-visible:outline-dark-three"
				>
					<XIcon class="size-5" />
				</button>
				<div class="min-w-0 flex-1 leading-tight">
					<h2 id="{id}-titulo" class="font-display text-[0.9375rem] font-semibold">Vista previa</h2>
					<p
						class="flex min-w-0 items-center gap-1.5 text-xs text-light-two_d dark:text-dark-two_d"
						aria-live="polite"
					>
						{#if sinGuardar}
							<span
								class="size-1.5 shrink-0 rounded-full bg-light-warning dark:bg-dark-warning"
								aria-hidden="true"
							></span>
							Con cambios sin guardar
						{:else}
							<span class="truncate font-mono">{DOMINIO_PUBLICO}/{tarjeta.slug}</span>
						{/if}
					</p>
				</div>
			</header>
			<!-- `relative` + `overflow-hidden`: el botón flotante de la tarjeta se ancla aquí -->
			<div class="relative min-h-0 flex-1 overflow-hidden">
				<div class="h-full overflow-y-auto overscroll-contain" data-espejo>
					<TarjetaVista {tarjeta} modo="vista-previa" />
				</div>
			</div>
		</div>
	{/if}
</dialog>
