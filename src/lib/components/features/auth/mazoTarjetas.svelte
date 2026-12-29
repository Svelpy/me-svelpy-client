<!--
	El mazo de vCards junto al login: se reparte al entrar y cada pocos segundos pasa la siguiente al
	frente. El fondo toma el color de la que está delante. Solo se ven las tarjetas: se detiene con el
	puntero encima y no rota si la persona pide menos movimiento.
-->
<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import TarjetaFuentes from '../tarjeta/tarjetaFuentes.svelte';
	import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
	import { tipografiaPorId } from '#lib/config/tipografiasTarjeta.config.ts';
	import CartaAbanico from './cartaAbanico.svelte';
	import FondoMezclado from './fondoMezclado.svelte';
	import { MAZO } from './mazo.ts';
	import TarjetaMuestra from './tarjetaMuestra.svelte';
	import VentanaMovil from './ventanaMovil.svelte';

	/** `movil`: la versión que va sobre el formulario */
	let { movil = false }: { movil?: boolean } = $props();

	const INTERVALO = 3800;
	const total = MAZO.length;
	const mitad = Math.floor(total / 2);
	const tipografias = MAZO.map((t) => tipografiaPorId(t.tipografia));

	let activa = $state(0);
	let encima = $state(false);
	const menosMovimiento = new MediaQuery('prefers-reduced-motion: reduce');

	$effect(() => {
		if (encima || menosMovimiento.current) return;
		const siguiente = (activa + 1) % total;
		const turno = setTimeout(() => (activa = siguiente), INTERVALO);
		return () => clearTimeout(turno);
	});

	/** Lugar en el abanico: 0 al frente, negativos a la izquierda, positivos a la derecha */
	const lugar = (indice: number) => ((indice - activa + total + mitad) % total) - mitad;
	const tono = $derived(TEMAS_TARJETA[MAZO[activa].preset].colores.color_primario);
</script>

<TarjetaFuentes {tipografias} precargar={false} />

{#snippet cartas()}
	{#each MAZO as tarjeta, indice (tarjeta.slug)}
		<CartaAbanico lugar={lugar(indice)}>
			<TarjetaMuestra {tarjeta} />
		</CartaAbanico>
	{/each}
{/snippet}

{#if movil}
	<VentanaMovil {tono}>{@render cartas()}</VentanaMovil>
{:else}
	<aside
		aria-label="Tarjetas de ejemplo"
		class="relative hidden flex-col items-center justify-center px-8 py-16 lg:flex"
		onpointerenter={() => (encima = true)}
		onpointerleave={() => (encima = false)}
	>
		<FondoMezclado {tono} />

		<div class="relative h-[25rem] w-full motion-safe:animate-aparecer" aria-hidden="true" inert>
			{@render cartas()}
		</div>
	</aside>
{/if}
