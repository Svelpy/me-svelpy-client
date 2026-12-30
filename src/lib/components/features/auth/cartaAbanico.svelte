<!-- Una carta en su lugar del abanico (0 al frente, ±1 y ±2 a los lados); al entrar sale del montón -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { lugar, children }: { lugar: number; children: Snippet } = $props();

	const distancia = $derived(Math.abs(lugar));
</script>

<div
	class="abrir absolute top-0 left-1/2 -ml-30 origin-bottom transition-transform duration-700 ease-[cubic-bezier(0.34,1.3,0.5,1)] motion-reduce:transition-none"
	data-lugar={lugar}
	style:z-index={10 - distancia}
	style:transform="translate({lugar * 27}%, {distancia * 1.1}rem) rotate({lugar * 7}deg) scale({1 -
		distancia * 0.09})"
>
	{@render children()}
</div>

<style>
	/* Solo el punto de partida: el de llegada es el lugar de cada carta. La espera deja que el montón
	   termine de aparecer. `backwards` para no tapar después la transición al rotar */
	@media (prefers-reduced-motion: no-preference) {
		.abrir {
			animation: abrir 1.1s cubic-bezier(0.65, 0, 0.25, 1) 0.6s backwards;
		}
	}

	@keyframes abrir {
		from {
			transform: none;
		}
	}
</style>
