<!--
	La tarjeta que se arma mientras la persona se registra: su enlace, su nombre y los colores y la
	tipografía que sugiere su rubro (los mismos con los que nacerá). Es solo una muestra: inerte.
-->
<script lang="ts">
	import CartaAbanico from '../auth/cartaAbanico.svelte';
	import CartaMazo from '../auth/cartaMazo.svelte';
	import { MAZO, tarjetaDeMuestra } from '../auth/mazo.ts';
	import VentanaMovil from '../auth/ventanaMovil.svelte';
	import { valoresDeRubro } from '#lib/config/rubros.config.ts';
	import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';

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

	// La tarjeta pública real con lo escrito hasta ahora; lo vacío, con un texto que guía
	const propia = $derived(
		tarjetaDeMuestra({
			preset: valores.preset,
			tipografia: valores.tipografia,
			datos: {
				slug: slug || 'tu-nombre',
				rubro: rubro.trim() || 'A qué te dedicas',
				prefijo: prefijo.trim() || null,
				nombres: nombres.trim() || (apellidos.trim() ? '' : 'Tu nombre'),
				apellidos: apellidos.trim() || null,
				cargo: cargo.trim() || null
			}
		})
	);

	// Las del mazo del login, detrás de la propia y sin repetir su tema
	const LUGARES = [-1, 1, -2, 2];
	const detras = $derived(
		MAZO.filter((t) => t.theme.color_primario !== propia.theme.color_primario).slice(0, 4)
	);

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

{#snippet cartas()}
	<div class="relative h-[26rem] w-full motion-safe:animate-aparecer">
		<CartaAbanico lugar={0}>
			<div bind:this={carta}>
				<CartaMazo tarjeta={propia} />
			</div>
		</CartaAbanico>
		{#each detras as tarjeta, indice (tarjeta.slug)}
			<CartaAbanico lugar={LUGARES[indice]}>
				<div aria-hidden="true">
					<CartaMazo {tarjeta} />
				</div>
			</CartaAbanico>
		{/each}
	</div>
{/snippet}

{#if movil}
	<VentanaMovil tono={TEMAS_TARJETA[valores.preset].colores.color_primario}>
		{@render cartas()}
	</VentanaMovil>
{:else}
	<div class="w-full" inert>{@render cartas()}</div>
{/if}
