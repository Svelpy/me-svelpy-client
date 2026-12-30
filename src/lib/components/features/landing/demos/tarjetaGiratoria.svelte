<!--
	Una tarjeta que gira en 3D y en cada vuelta muestra la de otro rubro: la tarjeta pública real
	(`CartaMazo` → `TarjetaVista`) con el tema y la tipografía con que nace en ese rubro. Dos caras
	sobre un eje Y: mientras una se ve, la de atrás ya trae la siguiente.
	Se pinta en el navegador cuando el navegador queda libre (el alto queda reservado), se pausa fuera
	de la pantalla y, si la persona pide menos movimiento, cambia con un fundido en vez de girar.
	Es adorno: el nombre accesible resume lo que muestra.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { MediaQuery } from 'svelte/reactivity';
	import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
	import type { TarjetaPublica } from '#lib/interfaces/index.ts';
	import { cn } from '#lib/utils/cn.ts';
	import CartaMazo from '../../auth/cartaMazo.svelte';

	interface Props {
		tarjetas: TarjetaPublica[];
		/** Nombre accesible de la animación */
		etiqueta: string;
		/** Milisegundos que se ve cada tarjeta, giro incluido */
		intervalo?: number;
		class?: string;
	}

	let { tarjetas, etiqueta, intervalo = 3600, class: className = '' }: Props = $props();

	const menosMovimiento = new MediaQuery('prefers-reduced-motion: reduce');

	/** Vueltas dadas: el giro es `vuelta * 180deg`; la cara visible alterna */
	let vuelta = $state(0);
	/** Qué tarjeta lleva cada cara (0 = frente, 1 = dorso) */
	let caras = $state([0, 1]);
	let actual = $state(0);
	let montado = $state(false);
	let enPantalla = $state(false);
	let raiz = $state<HTMLElement>();

	const tarjeta = $derived(tarjetas[actual]);
	const tema = $derived(
		Object.values(TEMAS_TARJETA).find(
			(t) => t.colores.color_primario === tarjeta.theme.color_primario
		)?.nombre
	);

	onMount(() => {
		const pintar = () => (montado = true);
		const espera =
			'requestIdleCallback' in window
				? requestIdleCallback(pintar, { timeout: 800 })
				: setTimeout(pintar, 200);
		if (!raiz || !('IntersectionObserver' in window)) {
			enPantalla = true;
			return;
		}
		const observador = new IntersectionObserver(([entrada]) => {
			enPantalla = entrada.isIntersecting;
		});
		observador.observe(raiz);
		return () => {
			observador.disconnect();
			if ('cancelIdleCallback' in window) cancelIdleCallback(espera as number);
			else clearTimeout(espera);
		};
	});

	$effect(() => {
		if (!montado || !enPantalla || tarjetas.length < 2) return;
		const siguiente = (actual + 1) % tarjetas.length;
		const turno = setTimeout(() => {
			// La cara de atrás recibe la siguiente antes de girar hacia ella
			const atras = vuelta % 2 === 0 ? 1 : 0;
			caras[atras] = siguiente;
			if (menosMovimiento.current) {
				caras[1 - atras] = siguiente;
				actual = siguiente;
				return;
			}
			vuelta += 1;
			// El rubro de abajo cambia a mitad del giro, cuando la tarjeta queda de canto
			// (no se cancela: si la sección sale de pantalla en ese medio segundo, igual queda al día)
			setTimeout(() => (actual = siguiente), 450);
		}, intervalo);
		return () => clearTimeout(turno);
	});
</script>

<figure class={cn('flex flex-col items-center', className)}>
	<div
		bind:this={raiz}
		role="img"
		aria-label={etiqueta}
		class="relative isolate grid h-[29rem] w-full place-items-center sm:h-[33rem]"
	>
		<!-- Un halo del color de la tarjeta que se ve -->
		<div
			class="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto aspect-square w-[min(30rem,100%)] -translate-y-1/2 bg-[color-mix(in_oklab,var(--tono)_26%,transparent)] mask-[radial-gradient(closest-side,black,transparent)] transition-colors duration-700 motion-reduce:transition-none"
			style:--tono={tarjeta.theme.color_primario}
			aria-hidden="true"
		></div>

		{#if montado}
			<!-- 15rem a 1.2 = 18rem en pantallas anchas; en el celular, a su tamaño -->
			<div
				class="[perspective:1600px] motion-safe:animate-aparecer sm:scale-[1.2]"
				aria-hidden="true"
				inert
			>
				{#if menosMovimiento.current}
					{#key caras[0]}
						<div in:fade={{ duration: 400 }}>
							<CartaMazo tarjeta={tarjetas[caras[0]]} />
						</div>
					{/key}
				{:else}
					<div
						class="giro relative h-94 w-60"
						style:transform="rotateY({vuelta * 180}deg)"
						data-testid="tarjeta-giratoria"
					>
						{#each caras as indice, cara (cara)}
							<div
								class="cara absolute inset-0"
								style:transform={cara === 1 ? 'rotateY(180deg)' : undefined}
								data-cara={cara === (vuelta % 2 === 0 ? 0 : 1) ? 'visible' : 'oculta'}
							>
								<CartaMazo tarjeta={tarjetas[indice]} />
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>

	<!-- Qué rubro se ve y con qué estilo nace -->
	<figcaption class="mt-2 text-sm text-muted dark:text-plum-300" aria-hidden="true">
		<span class="font-semibold text-ink dark:text-white">{tarjeta.rubro}</span>
		{#if tema}· estilo {tema}{/if}
	</figcaption>
</figure>

<style>
	.giro {
		transform-style: preserve-3d;
		transition: transform 0.9s cubic-bezier(0.45, 0, 0.2, 1);
	}

	.cara {
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
</style>
