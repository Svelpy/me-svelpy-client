<!--
	Fondo de una sección de la landing: unas pocas tarjetas ME que flotan despacio por todo el ancho,
	como un patrón. Cada una es la tarjeta pública real (`CartaMazo`, la misma del mazo del hero y del
	login), a escala y muy tenue para no competir con el contenido. Es adorno: inerte y oculta a los
	lectores de pantalla.
	Rendimiento: se pinta recién cuando la sección se acerca a la pantalla, se mueve solo con
	`transform`, se pausa fuera de la pantalla, pone 2 tarjetas en el celular y 4 en pantallas
	anchas, y queda quieta si la persona pide menos movimiento.
	La sección que la contiene necesita `relative isolate` para que el fondo quede detrás del texto.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import CartaMazo from '../../auth/cartaMazo.svelte';
	import { MAZO } from '../../auth/mazo.ts';
	import { cn } from '#lib/utils/cn.ts';

	interface Props {
		/** Cambia qué tarjetas salen y por dónde andan, para que cada sección se vea distinta */
		semilla?: number;
		class?: string;
	}

	let { semilla = 0, class: className = '' }: Props = $props();

	/**
	 * Recorridos: borde del que parte (izquierdo o derecho, en % del ancho), altura (en % de la
	 * sección) y dos desvíos (en rem) por los que pasa antes de volver. Pegados a los bordes, para
	 * que el centro (el texto) quede más libre.
	 */
	const RECORRIDOS = [
		{ lado: 'left', borde: -4, y: 6, a: [9, 5], b: [3, 12], giro: [-14, -4], segundos: 58 },
		{ lado: 'right', borde: -6, y: 58, a: [-8, -10], b: [-12, -3], giro: [-8, -18], segundos: 62 },
		{ lado: 'right', borde: -2, y: 2, a: [-10, 7], b: [-4, 14], giro: [10, 2], segundos: 66 },
		{ lado: 'left', borde: 2, y: 60, a: [11, -8], b: [5, -2], giro: [6, 16], segundos: 72 }
	] as const;

	// En el celular, una arriba a la izquierda y otra abajo a la derecha
	const ancho = new MediaQuery('min-width: 640px', true);
	const cantidad = $derived(ancho.current ? RECORRIDOS.length : 2);
	const tarjetas = $derived(
		RECORRIDOS.slice(0, cantidad).map((recorrido, i) => ({
			...recorrido,
			tarjeta: MAZO[(semilla + i) % MAZO.length],
			// Cada sección arranca en otro punto del ciclo
			desfase: -((semilla * 13 + i * 17) % recorrido.segundos)
		}))
	);

	let raiz = $state<HTMLElement>();
	let cerca = $state(false);
	let enPantalla = $state(false);

	onMount(() => {
		if (!raiz) return;
		if (!('IntersectionObserver' in window)) {
			cerca = enPantalla = true;
			return;
		}
		// Se pinta un poco antes de llegar, y una vez pintada se queda
		const acercarse = new IntersectionObserver(
			([entrada]) => {
				if (!entrada.isIntersecting) return;
				acercarse.disconnect();
				// Adorno: espera a que el navegador quede libre
				const pintar = () => (cerca = true);
				if ('requestIdleCallback' in window) requestIdleCallback(pintar, { timeout: 1500 });
				else setTimeout(pintar, 300);
			},
			{ rootMargin: '400px 0px' }
		);
		const mirar = new IntersectionObserver(([entrada]) => {
			enPantalla = entrada.isIntersecting;
		});
		acercarse.observe(raiz);
		mirar.observe(raiz);
		return () => {
			acercarse.disconnect();
			mirar.disconnect();
		};
	});
</script>

<div
	bind:this={raiz}
	class={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)}
	data-fondo-tarjetas
	aria-hidden="true"
	inert
>
	{#if cerca}
		{#each tarjetas as t (t.tarjeta.slug)}
			<div
				class="flotar absolute opacity-[0.14] dark:opacity-[0.09]"
				class:pausado={!enPantalla}
				style:left={t.lado === 'left' ? `${t.borde}%` : undefined}
				style:right={t.lado === 'right' ? `${t.borde}%` : undefined}
				style:top="{t.y}%"
				style:--giro-0="{t.giro[0]}deg"
				style:--giro-1="{t.giro[1]}deg"
				style:--ax="{t.a[0]}rem"
				style:--ay="{t.a[1]}rem"
				style:--bx="{t.b[0]}rem"
				style:--by="{t.b[1]}rem"
				style:animation-duration="{t.segundos}s"
				style:animation-delay="{t.desfase}s"
			>
				<!-- 15rem a 0.6: una tarjeta de 9rem, como un patrón (la caja mide lo que se ve) -->
				<div class="h-[14.1rem] w-36">
					<div class="origin-top-left motion-safe:animate-aparecer" style="scale: 0.6">
						<CartaMazo tarjeta={t.tarjeta} />
					</div>
				</div>
			</div>
		{/each}
	{/if}
</div>

<style>
	.flotar {
		transform: rotate(var(--giro-0));
		will-change: transform;
	}

	/* Va y vuelve por dos desvíos, sin saltos: el recorrido entero dura un minuto */
	@media (prefers-reduced-motion: no-preference) {
		.flotar {
			animation-name: flotar;
			animation-timing-function: ease-in-out;
			animation-iteration-count: infinite;
			animation-direction: alternate;
		}
	}

	.pausado {
		animation-play-state: paused;
	}

	@keyframes flotar {
		0% {
			transform: translate(0, 0) rotate(var(--giro-0));
		}
		50% {
			transform: translate(var(--ax), var(--ay)) rotate(var(--giro-1));
		}
		100% {
			transform: translate(var(--bx), var(--by)) rotate(var(--giro-0));
		}
	}
</style>
