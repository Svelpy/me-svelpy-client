<!--
	La tarjeta que se arma mientras la persona se registra: su enlace, su nombre y los colores y la
	tipografía que sugiere su rubro (los mismos con los que nacerá). Es solo una muestra: inerte.
-->
<script lang="ts">
	import CartaAbanico from '../auth/cartaAbanico.svelte';
	import { MAZO, MOTIVOS, type TarjetaDeMuestra } from '../auth/mazo.ts';
	import TarjetaMuestra from '../auth/tarjetaMuestra.svelte';
	import VentanaMovil from '../auth/ventanaMovil.svelte';
	import TarjetaFuentes from '../tarjeta/tarjetaFuentes.svelte';
	import { valoresDeRubro } from '#lib/config/rubros.config.ts';
	import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
	import { tipografiaPorId } from '#lib/config/tipografiasTarjeta.config.ts';
	import { iniciales, nombreCompleto } from '#lib/utils/tarjeta.ts';

	interface Props {
		slug: string;
		prefijo: string;
		nombres: string;
		apellidos: string;
		cargo: string;
		rubro: string;
		/** La versión que va sobre el formulario */
		movil?: boolean;
	}

	let { slug, prefijo, nombres, apellidos, cargo, rubro, movil = false }: Props = $props();

	const valores = $derived(valoresDeRubro(rubro));
	const tipografia = $derived(tipografiaPorId(valores.tipografia));

	const propia = $derived<TarjetaDeMuestra>({
		preset: valores.preset,
		tipografia: valores.tipografia,
		motivo: MOTIVOS[valores.preset],
		iniciales: iniciales({ prefijo, nombres, apellidos }) || '?',
		nombre: nombreCompleto({ prefijo, nombres, apellidos }) || 'Tu nombre',
		cargo: cargo.trim() || rubro.trim() || 'A qué te dedicas',
		slug: slug || 'tu-nombre'
	});

	// Las del mazo del login, detrás de la propia y sin repetir su tema
	const LUGARES = [-1, 1, -2, 2];
	const detras = $derived(MAZO.filter((t) => t.preset !== valores.preset).slice(0, 4));

	let carta = $state<HTMLDivElement>();
	let presetPintado: string | undefined;

	// Cuando el rubro cambia el tema, la tarjeta gira (sin volver a montar lo escrito)
	$effect(() => {
		const preset = valores.preset;
		if (
			presetPintado &&
			presetPintado !== preset &&
			!window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			carta?.animate(
				{ transform: ['perspective(900px) rotateY(-75deg)', 'perspective(900px) rotateY(0)'] },
				{ duration: 650, easing: 'cubic-bezier(0.2, 1.3, 0.4, 1)' }
			);
		}
		presetPintado = preset;
	});
</script>

<TarjetaFuentes
	tipografias={[tipografia, ...MAZO.map((t) => tipografiaPorId(t.tipografia))]}
	precargar={false}
/>

{#snippet cartas()}
	<CartaAbanico lugar={0}>
		<div bind:this={carta}>
			<TarjetaMuestra tarjeta={propia} />
		</div>
	</CartaAbanico>
	{#each detras as tarjeta, indice (tarjeta.slug)}
		<CartaAbanico lugar={LUGARES[indice]}>
			<div aria-hidden="true">
				<TarjetaMuestra {tarjeta} />
			</div>
		</CartaAbanico>
	{/each}
{/snippet}

{#if movil}
	<VentanaMovil tono={TEMAS_TARJETA[valores.preset].colores.color_primario}>
		{@render cartas()}
	</VentanaMovil>
{:else}
	<div class="relative h-[25rem] w-full motion-safe:animate-aparecer" inert>
		{@render cartas()}
	</div>
{/if}
