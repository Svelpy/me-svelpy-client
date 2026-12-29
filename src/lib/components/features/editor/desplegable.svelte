<!--
	Lo opcional o lo que casi no se cambia, plegado: el título dice qué hay dentro y el resumen qué
	está lleno, para no tener que abrirlo. Se abre solo si adentro hay un error.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ChevronDownIcon } from '#lib/icons/outline/index.ts';

	interface Props {
		titulo: string;
		/** Lo que ya está lleno */
		resumen?: string;
		/** Colores del grupo, como puntos */
		muestras?: string[];
		forzarAbierto?: boolean;
		children: Snippet;
	}

	let { titulo, resumen, muestras, forzarAbierto = false, children }: Props = $props();

	let abierto = $state(false);
	$effect(() => {
		if (forzarAbierto) abierto = true;
	});
</script>

<details
	bind:open={abierto}
	class="group rounded-2xl border border-light-four/50 dark:border-dark-one_d"
>
	<summary
		class="flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 marker:content-none hover:bg-light-one_d/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-light-three dark:hover:bg-dark-one_d/60 dark:focus-visible:outline-dark-three [&::-webkit-details-marker]:hidden"
	>
		<span class="min-w-0 flex-1">
			<span class="block text-sm font-semibold">{titulo}</span>
			{#if resumen}
				<span class="block truncate text-xs text-light-two_d dark:text-dark-two_d">{resumen}</span>
			{/if}
		</span>
		{#if muestras}
			<span class="flex shrink-0 -space-x-1" aria-hidden="true">
				{#each muestras as color, indice (indice)}
					<span
						class="size-4 rounded-full ring-1 ring-light-four/60 dark:ring-dark-four/60"
						style:background={color}
					></span>
				{/each}
			</span>
		{/if}
		<ChevronDownIcon
			class="size-4 shrink-0 text-light-two_d transition-transform group-open:rotate-180 motion-reduce:transition-none dark:text-dark-two_d"
		/>
	</summary>
	<div class="space-y-4 px-4 pt-2 pb-4">{@render children()}</div>
</details>
