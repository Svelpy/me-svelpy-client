<!--
	Móvil y tableta: el abanico de vCards a escala, asomado sobre el formulario y desvanecido abajo,
	con el color de la tarjeta del frente. Decorativo; en escritorio va al lado y esto no se muestra.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import FondoMezclado from './fondoMezclado.svelte';

	let { tono, children }: { tono: string; children: Snippet } = $props();
</script>

<!-- De borde a borde de la pantalla, no de la columna del formulario: así el color no se corta -->
<div class="relative mx-[calc(50%-50vw)] mb-4 lg:hidden" aria-hidden="true" inert>
	<FondoMezclado {tono} vertical />
	<div
		class="h-[18.5rem] overflow-hidden mask-[linear-gradient(to_bottom,black_86%,transparent)] pt-2 [@media(max-height:700px)]:h-52"
	>
		<div class="relative h-[26rem] origin-top scale-70">
			{@render children()}
		</div>
	</div>
</div>
