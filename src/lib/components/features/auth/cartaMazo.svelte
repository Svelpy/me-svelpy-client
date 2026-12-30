<!--
	Una carta del mazo: la tarjeta pública de verdad (`TarjetaVista`), con el ancho de un celular y a
	escala, vista por una ventana del alto de la carta. Se ve lo primero que ve quien la abre: portada,
	nombre, accesos rápidos, «Guardar contacto» y el botón flotante. Decorativa e inerte.
-->
<script lang="ts">
	import type { TarjetaPublica } from '#lib/interfaces/index.ts';
	import TarjetaVista from '../tarjeta/tarjetaVista.svelte';

	let { tarjeta }: { tarjeta: TarjetaPublica } = $props();
</script>

<!-- 22.5rem (un celular) a 2/3 = 15rem; la ventana de 23.5rem muestra 35.25rem de tarjeta -->
<div
	class="h-94 w-60 overflow-hidden rounded-[1.75rem] shadow-[0_28px_50px_-22px_rgb(28_15_30/0.55)] ring-1 ring-black/10"
	data-testid="carta-mazo"
>
	<div class="relative h-[35.25rem] w-90 origin-top-left" style="scale: calc(2 / 3)">
		<TarjetaVista {tarjeta} modo="vista-previa" precargarFuentes={false} />
	</div>
</div>
