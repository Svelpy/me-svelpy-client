<!--
	Contenedor de sección de la landing: fondo por tono, ancho máximo y márgenes laterales comunes.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '#lib/utils/cn.ts';
	import FondoTarjetas from './fondoTarjetas.svelte';

	type Tone = 'white' | 'mist' | 'night';

	interface Props {
		id?: string;
		/** id del encabezado que nombra la sección (aria-labelledby). */
		labelledby?: string;
		tone?: Tone;
		class?: string;
		containerClass?: string;
		/** Tarjetas flotando de fondo; el número cambia cuáles y por dónde (ver `FondoTarjetas`) */
		fondo?: number;
		children: Snippet;
	}

	let {
		id,
		labelledby,
		tone = 'white',
		class: className = '',
		containerClass = '',
		fondo,
		children
	}: Props = $props();

	// `white` y `mist` siguen el modo (claro u oscuro); `night` es ciruela siempre
	const tones: Record<Tone, string> = {
		white: 'bg-white text-ink dark:bg-plum-900 dark:text-white',
		mist: 'bg-mist text-ink dark:bg-plum-950 dark:text-white',
		night: 'bg-plum-950 text-white'
	};
</script>

<section
	{id}
	aria-labelledby={labelledby}
	class={cn('relative isolate py-20 sm:py-28', tones[tone], className)}
>
	{#if fondo !== undefined}<FondoTarjetas semilla={fondo} />{/if}
	<div class={cn('mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8', containerClass)}>
		{@render children()}
	</div>
</section>
