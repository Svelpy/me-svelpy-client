<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/index.ts';
	import { ArrowLeftIcon } from '#lib/icons/outline/index.ts';

	/** Lo que necesita la barra de guardar de un panel con formulario */
	export interface GuardadoPanel {
		/** id del <form> que envía el botón */
		formulario: string;
		cambiado: boolean;
		enviando: boolean;
		/** Texto del botón (por defecto "Guardar cambios") */
		etiqueta?: string;
		/** Vuelve a lo guardado */
		descartar: () => void;
	}

	interface Props {
		titulo: string;
		descripcion?: string;
		children: Snippet;
		/** La barra aparece solo con cambios y queda al alcance, sin ir hasta el final */
		guardado?: GuardadoPanel;
		/** En el celular, vuelve al índice de la tarjeta */
		alVolver?: () => void;
	}

	let { titulo, descripcion, children, guardado, alVolver }: Props = $props();

	const id = $props.id();
</script>

<section aria-labelledby="{id}-titulo" class="min-w-0">
	{#if alVolver}
		<button
			type="button"
			onclick={alVolver}
			class="mb-5 inline-flex items-center gap-1.5 rounded-lg py-1 text-sm font-medium text-light-two_d hover:text-light-two focus-visible:outline-2 focus-visible:outline-light-three @3xl:hidden dark:text-dark-two_d dark:hover:text-dark-two"
		>
			<ArrowLeftIcon class="size-4" />
			Todas las partes de la tarjeta
		</button>
	{/if}
	<h2
		id="{id}-titulo"
		class="font-display text-[1.375rem] leading-tight font-semibold tracking-[-0.01em]"
	>
		{titulo}
	</h2>
	{#if descripcion}
		<p class="mt-1.5 max-w-[60ch] text-[0.9375rem] text-light-two_d dark:text-dark-two_d">
			{descripcion}
		</p>
	{/if}
	<div class="mt-6">{@render children()}</div>
	{#if guardado?.cambiado}
		<div
			class="sticky bottom-3 z-20 mt-8 flex flex-wrap items-center justify-end gap-x-2 gap-y-2 rounded-2xl border border-light-four/60 bg-light-one py-2.5 pr-2.5 pl-4 shadow-[0_14px_34px_-18px_rgb(28_15_30/0.55)] dark:border-dark-four/60 dark:bg-dark-one_d"
		>
			<p class="mr-auto text-sm font-medium">Cambios sin guardar</p>
			<Button variant="ghost" size="sm" onclick={guardado.descartar} disabled={guardado.enviando}>
				Descartar
			</Button>
			<Button type="submit" size="sm" form={guardado.formulario} loading={guardado.enviando}>
				{guardado.etiqueta ?? 'Guardar cambios'}
			</Button>
		</div>
	{/if}
</section>
