<script lang="ts">
	import TarjetaSeccion from '../ui/tarjetaSeccion.svelte';

	interface Props {
		titulo: string;
		texto: string;
		/** `photo_usuario_url`: la foto que acompaña la presentación */
		foto: string | null;
		nombre: string;
	}

	let { titulo, texto, foto, nombre }: Props = $props();
</script>

<TarjetaSeccion id="acerca" {titulo}>
	<div class="flex flex-col items-start gap-4 @4xl:flex-row @4xl:gap-6">
		{#if foto}
			<!-- Entera, sin recortar: puede ser vertical u horizontal -->
			<img
				src={foto}
				alt="Retrato de {nombre}"
				loading="lazy"
				decoding="async"
				class="max-h-80 w-auto max-w-full rounded-2xl @4xl:max-w-56 @4xl:shrink-0"
			/>
		{/if}
		{#if texto}
			<p class="max-w-[62ch] text-[1.0625rem] leading-relaxed whitespace-pre-line text-t-texto">
				{texto}
			</p>
		{/if}
	</div>
</TarjetaSeccion>
