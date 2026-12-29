<script lang="ts">
	import type { Snippet } from 'svelte';
	import { XIcon } from '#lib/icons/outline/index.ts';

	interface Props {
		open: boolean;
		title: string;
		onClose: () => void;
		children: Snippet;
		/** Fijo al pie, fuera del desplazamiento */
		footer?: Snippet;
	}

	let { open, title, onClose, children, footer }: Props = $props();

	const id = $props.id();
	let dialog = $state<HTMLDialogElement>();

	// <dialog> nativo: foco atrapado, Escape y el resto de la página inerte sin código extra
	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});

	$effect(() => {
		if (!open) return;
		const { overflow } = document.documentElement.style;
		document.documentElement.style.overflow = 'hidden';
		return () => {
			document.documentElement.style.overflow = overflow;
		};
	});

	function handleCancel(event: Event) {
		// El cierre lo decide el padre a través de `open`
		event.preventDefault();
		onClose();
	}

	function handleBackdropClick(event: MouseEvent) {
		if (event.target === dialog) onClose();
	}
</script>

<!--
	Cajón que entra desde la izquierda: la barra lateral de una pantalla cuando no hay espacio para
	tenerla siempre a la vista (celular). Su contenido solo existe mientras está abierto.
-->
<dialog
	bind:this={dialog}
	aria-labelledby="{id}-title"
	oncancel={handleCancel}
	onclick={handleBackdropClick}
	class="m-0 h-dvh max-h-none w-[min(20rem,86vw)] max-w-none overflow-hidden border-0 bg-light-one p-0 text-light-two shadow-2xl transition-[translate] duration-300 ease-out backdrop:bg-light-black/50 backdrop:backdrop-blur-sm motion-reduce:transition-none dark:bg-dark-one dark:text-dark-two dark:backdrop:bg-dark-black/60 starting:-translate-x-full"
>
	{#if open}
		<div class="flex h-full flex-col">
			<header class="flex h-16 shrink-0 items-center gap-3 px-5">
				<h2 id="{id}-title" class="min-w-0 flex-1 truncate font-display text-lg font-semibold">
					{title}
				</h2>
				<button
					type="button"
					onclick={onClose}
					aria-label="Cerrar"
					class="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-light-two_d transition-colors hover:bg-light-one_d focus-visible:outline-2 focus-visible:outline-light-three active:scale-90 dark:text-dark-two_d dark:hover:bg-dark-one_d dark:focus-visible:outline-dark-three"
				>
					<XIcon class="size-5" />
				</button>
			</header>
			<div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-5">
				{@render children()}
			</div>
			{#if footer}
				<footer class="shrink-0 px-3 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
					{@render footer()}
				</footer>
			{/if}
		</div>
	{/if}
</dialog>
