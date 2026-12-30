<script lang="ts">
	import TarjetaSeccion from '../ui/tarjetaSeccion.svelte';

	interface Props {
		titulo: string;
		texto: string;
		/** `photo_usuario_url`: la foto que acompaña la presentación (puede ser la persona o su local) */
		foto: string | null;
		nombre: string;
	}

	let { titulo, texto, foto, nombre }: Props = $props();

	/** Desde este largo el texto se muestra recortado, con «Leer más» */
	const LARGO_RECORTE = 320;

	const largo = $derived(texto.length > LARGO_RECORTE);
	let expandido = $state(false);
</script>

<TarjetaSeccion id="acerca" {titulo}>
	<div class="flex flex-col items-center gap-5 @4xl:flex-row @4xl:items-start @4xl:gap-7">
		{#if foto}
			<!-- Entera, sin recortar: puede ser vertical u horizontal. Centrada en el celular -->
			<img
				src={foto}
				alt="Imagen de la presentación de {nombre}"
				loading="lazy"
				decoding="async"
				class="max-h-72 w-auto max-w-full rounded-2xl @4xl:max-h-80 @4xl:max-w-56 @4xl:shrink-0"
			/>
		{/if}
		{#if texto}
			<!-- El texto entero va en el HTML (buscadores); recortado solo a la vista -->
			<div class="w-full min-w-0">
				<p
					id="acerca-texto"
					class={[
						'max-w-[62ch] text-[1.0625rem] leading-relaxed whitespace-pre-line text-t-texto',
						largo && !expandido && 'line-clamp-6'
					]}
				>
					{texto}
				</p>
				{#if largo}
					<button
						type="button"
						aria-expanded={expandido}
						aria-controls="acerca-texto"
						onclick={() => (expandido = !expandido)}
						class="mt-2 rounded-lg font-semibold text-t-primario underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-t-primario"
					>
						{expandido ? 'Leer menos' : 'Leer más'}
					</button>
				{/if}
			</div>
		{/if}
	</div>
</TarjetaSeccion>
