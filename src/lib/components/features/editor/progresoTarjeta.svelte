<!--
	Qué le falta a la tarjeta, con un enlace a cada cosa. Plegado ocupa dos líneas y desaparece
	cuando ya está todo.
-->
<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import { ChevronDownIcon } from '#lib/icons/outline/index.ts';
	import { pasosDeTarjeta } from '#lib/utils/progresoTarjeta.ts';
	import { getEditor, type PanelEditor } from './estadoEditor.svelte.ts';

	interface Props {
		enlace: (panel: PanelEditor) => ResolvedPathname;
		class?: string;
	}

	let { enlace, class: className }: Props = $props();

	const editor = getEditor();
	const pasos = $derived(pasosDeTarjeta(editor.tarjeta));
	const pendientes = $derived(pasos.filter((paso) => !paso.hecho));
	const hechos = $derived(pasos.length - pendientes.length);
</script>

{#if pendientes.length > 0}
	<details class={['group rounded-2xl bg-light-one_d dark:bg-dark-one_d', className]}>
		<summary
			class="cursor-pointer rounded-2xl px-3 py-2.5 marker:content-none focus-visible:outline-2 focus-visible:outline-light-three dark:focus-visible:outline-dark-three [&::-webkit-details-marker]:hidden"
		>
			<span class="flex items-center justify-between gap-2">
				<span class="text-sm font-semibold">Completa tu tarjeta</span>
				<ChevronDownIcon
					class="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
				/>
			</span>
			<span class="mt-1.5 flex items-center gap-2">
				<span
					class="h-1.5 flex-1 overflow-hidden rounded-full bg-light-four/35 dark:bg-dark-four/35"
					aria-hidden="true"
				>
					<span
						class="block h-full rounded-full bg-light-three dark:bg-dark-three"
						style:width="{(hechos / pasos.length) * 100}%"
					></span>
				</span>
				<span class="text-xs text-light-two_d tabular-nums dark:text-dark-two_d">
					{hechos} de {pasos.length}
				</span>
			</span>
		</summary>
		<ul class="space-y-0.5 px-1.5 pb-2">
			{#each pendientes as paso (paso.texto)}
				<li>
					<a
						href={enlace(paso.panel)}
						class="block rounded-lg px-1.5 py-1.5 text-xs font-medium hover:bg-light-one focus-visible:outline-2 focus-visible:outline-light-three dark:hover:bg-dark-one dark:focus-visible:outline-dark-three"
					>
						{paso.texto}
					</a>
				</li>
			{/each}
		</ul>
	</details>
{/if}
