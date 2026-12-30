<!--
	El mazo de vCards: se reparte al entrar y cada pocos segundos pasa la siguiente al frente. Cada
	carta es la tarjeta pública real (`CartaMazo` → `TarjetaVista`) con datos de ejemplo. Solo se ven
	las tarjetas: se detiene con el puntero encima o fuera de la pantalla, y no rota si la persona pide
	menos movimiento. Se pinta en el navegador, después de cargar la página, para no competir con lo
	primero que se ve (el alto queda reservado, así nada salta).
	- `lateral`: junto al formulario del login (escritorio); el fondo toma el color de la del frente.
	- `movil`: sobre el formulario del login, a escala.
	- `landing`: el visual del hero de la landing.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import CartaAbanico from './cartaAbanico.svelte';
	import CartaMazo from './cartaMazo.svelte';
	import FondoMezclado from './fondoMezclado.svelte';
	import { MAZO } from './mazo.ts';
	import VentanaMovil from './ventanaMovil.svelte';

	interface Props {
		variante?: 'lateral' | 'movil' | 'landing';
		/** Atajo de la versión del login que va sobre el formulario */
		movil?: boolean;
	}

	let { variante: varianteProp, movil = false }: Props = $props();

	const variante = $derived(varianteProp ?? (movil ? 'movil' : 'lateral'));

	const INTERVALO = 3800;
	const total = MAZO.length;
	const mitad = Math.floor(total / 2);

	let activa = $state(0);
	let encima = $state(false);
	let enPantalla = $state(true);
	let montado = $state(false);
	let raiz = $state<HTMLElement>();
	const menosMovimiento = new MediaQuery('prefers-reduced-motion: reduce');

	onMount(() => {
		// Las tarjetas son adorno: esperan a que el navegador quede libre
		const pintar = () => (montado = true);
		if ('requestIdleCallback' in window) {
			const id = requestIdleCallback(pintar, { timeout: 600 });
			return () => cancelIdleCallback(id);
		}
		const id = setTimeout(pintar, 200);
		return () => clearTimeout(id);
	});

	$effect(() => {
		if (!raiz || !('IntersectionObserver' in window)) return;
		const observador = new IntersectionObserver(([entrada]) => {
			enPantalla = entrada.isIntersecting;
		});
		observador.observe(raiz);
		return () => observador.disconnect();
	});

	$effect(() => {
		if (!montado || encima || !enPantalla || menosMovimiento.current) return;
		const siguiente = (activa + 1) % total;
		const turno = setTimeout(() => (activa = siguiente), INTERVALO);
		return () => clearTimeout(turno);
	});

	/** Lugar en el abanico: 0 al frente, negativos a la izquierda, positivos a la derecha */
	const lugar = (indice: number) => ((indice - activa + total + mitad) % total) - mitad;
	const tono = $derived(MAZO[activa].theme.color_primario);
</script>

{#snippet cartas()}
	{#if montado}
		<div class="relative h-[26rem] w-full motion-safe:animate-aparecer">
			{#each MAZO as tarjeta, indice (tarjeta.slug)}
				<CartaAbanico lugar={lugar(indice)}>
					<CartaMazo {tarjeta} />
				</CartaAbanico>
			{/each}
		</div>
	{/if}
{/snippet}

{#if variante === 'movil'}
	<VentanaMovil {tono}>{@render cartas()}</VentanaMovil>
{:else if variante === 'landing'}
	<div
		bind:this={raiz}
		role="img"
		aria-label="Tarjetas ME de ejemplo: una pediatra, un chef, una fotógrafa, un entrenador y una estilista, cada una con sus colores y su tipografía"
		class="relative isolate h-[19rem] w-full sm:h-[27rem]"
		onpointerenter={() => (encima = true)}
		onpointerleave={() => (encima = false)}
	>
		<!-- Un halo del color de la tarjeta del frente, que cambia con ella -->
		<div
			class="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto aspect-square w-[min(34rem,100%)] -translate-y-1/2 bg-[color-mix(in_oklab,var(--tono)_24%,transparent)] mask-[radial-gradient(closest-side,black,transparent)] transition-colors duration-700 motion-reduce:transition-none"
			style:--tono={tono}
			aria-hidden="true"
		></div>
		<div class="h-[26rem] origin-top max-sm:scale-[0.72]" aria-hidden="true" inert>
			{@render cartas()}
		</div>
	</div>
{:else}
	<aside
		bind:this={raiz}
		aria-label="Tarjetas de ejemplo"
		class="relative hidden flex-col items-center justify-center px-8 py-16 lg:flex"
		onpointerenter={() => (encima = true)}
		onpointerleave={() => (encima = false)}
	>
		<FondoMezclado {tono} />

		<div class="relative h-[26rem] w-full" aria-hidden="true" inert>
			{@render cartas()}
		</div>
	</aside>
{/if}
