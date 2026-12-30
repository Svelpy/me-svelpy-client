<!--
	Crear y personalizar la tarjeta: el texto y una tarjeta pública real que gira por distintos
	rubros, cada uno con el estilo con que nace su tarjeta.
-->
<script lang="ts">
	import { GIRO } from '../../auth/mazo.ts';
	import TarjetaGiratoria from '../demos/tarjetaGiratoria.svelte';
	import { LandingSection, SectionHeader } from '../ui/index.ts';
	import { DISENO } from '../landing.content.ts';
</script>

<LandingSection id="diseno" labelledby="diseno-titulo">
	<div
		class="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16"
	>
		<div>
			<SectionHeader id="diseno-titulo" title={DISENO.titulo} subtitle={DISENO.subtitulo} />
			<p class="mt-5 max-w-[46ch] text-sm text-muted dark:text-plum-300">{DISENO.nota}</p>
		</div>
		<TarjetaGiratoria tarjetas={GIRO} etiqueta={DISENO.etiqueta} />
	</div>
</LandingSection>
