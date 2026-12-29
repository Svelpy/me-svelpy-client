<!--
	"Publicar tarjeta" para un user con plan Free. No se deshabilita (un botón gris no explica nada):
	al tocarlo abre un globo que dice por qué no se puede y cómo resolverlo. Es un "toggletip":
	el texto entra en una región viva para que el lector de pantalla lo anuncie.
-->
<script lang="ts">
	import { scale } from 'svelte/transition';
	import { Button } from '#lib/components/ui/index.ts';
	import { LockIcon, XIcon } from '#lib/icons/outline/index.ts';
	import { clickOutside } from '#lib/utils/clickOutside.ts';
	import { cn } from '#lib/utils/cn.ts';
	import { urlActivarPro } from '#lib/utils/plan.ts';
	import { portal } from '#lib/utils/portal.ts';

	interface Props {
		/** Para el mensaje de WhatsApp */
		slug: string;
		fullWidth?: boolean;
		class?: string;
	}

	let { slug, fullWidth = false, class: className }: Props = $props();

	/** Distancia mínima del globo a los bordes de la pantalla y al botón */
	const MARGEN = 16;
	const SEPARACION = 8;

	const id = $props.id();
	let abierto = $state(false);
	let contenedor = $state<HTMLDivElement>();
	let globo = $state<HTMLDivElement>();
	let posicion = $state({ top: 0, left: 0, arriba: false });

	function cerrar(devolverFoco = false) {
		abierto = false;
		if (devolverFoco) contenedor?.querySelector('button')?.focus();
	}

	function teclas(event: KeyboardEvent) {
		if (event.key === 'Escape' && abierto) {
			event.preventDefault();
			cerrar(true);
		}
	}

	/**
	 * El globo vive en <body> con posición fija: así no lo recorta la barra lateral (que tiene su
	 * propio scroll). Se abre bajo el botón, alineado a su inicio y sin salirse de la pantalla; si
	 * abajo no cabe, se abre encima.
	 */
	function ubicar() {
		const boton = contenedor?.getBoundingClientRect();
		if (!boton || !globo) return;
		const { offsetWidth: ancho, offsetHeight: alto } = globo;
		const maximo = window.innerWidth - ancho - MARGEN;
		const arriba =
			boton.bottom + SEPARACION + alto > window.innerHeight - MARGEN &&
			boton.top - SEPARACION - alto > MARGEN;
		posicion = {
			top: arriba ? boton.top - SEPARACION - alto : boton.bottom + SEPARACION,
			left: Math.max(MARGEN, Math.min(boton.left, maximo)),
			arriba
		};
	}

	$effect(() => {
		if (!abierto || !globo) return;
		ubicar();
		window.addEventListener('resize', ubicar);
		window.addEventListener('scroll', ubicar, true);
		return () => {
			window.removeEventListener('resize', ubicar);
			window.removeEventListener('scroll', ubicar, true);
		};
	});
</script>

<svelte:window onkeydown={teclas} />

<div bind:this={contenedor} class={cn(fullWidth && 'w-full', className)}>
	<Button
		variant="accent"
		size="sm"
		{fullWidth}
		aria-expanded={abierto}
		aria-controls="{id}-globo"
		onclick={() => (abierto = !abierto)}
	>
		{#snippet leftIcon()}<LockIcon class="size-4" />{/snippet}
		Publicar tarjeta
	</Button>
</div>

<!-- La región existe siempre: así el lector anuncia el texto cuando aparece -->
<div id="{id}-globo" role="status" use:portal class="contents">
	{#if abierto}
		<div
			bind:this={globo}
			use:clickOutside={{ callback: () => cerrar(), exclude: contenedor }}
			transition:scale={{ duration: 140, start: 0.96 }}
			style:top="{posicion.top}px"
			style:left="{posicion.left}px"
			class={cn(
				'fixed z-50 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-light-four/40 bg-light-one p-4 text-left font-sans text-light-two shadow-xl dark:border-dark-one_d dark:bg-dark-one dark:text-dark-two',
				posicion.arriba ? 'origin-bottom-left' : 'origin-top-left'
			)}
		>
			<div class="flex items-start gap-3">
				<p class="min-w-0 flex-1 font-semibold text-light-two dark:text-dark-two">
					Publicar es parte del plan Pro
				</p>
				<button
					type="button"
					onclick={() => cerrar(true)}
					aria-label="Cerrar"
					class="-mt-1 -mr-1.5 grid size-7 shrink-0 place-items-center rounded-full text-light-two_d transition-colors hover:bg-light-one_d hover:text-light-two focus-visible:outline-2 focus-visible:outline-light-three dark:text-dark-two_d dark:hover:bg-dark-one_d dark:hover:text-dark-two dark:focus-visible:outline-dark-three"
				>
					<XIcon class="size-4" />
				</button>
			</div>
			<p class="mt-1 text-sm leading-snug text-light-two_d dark:text-dark-two_d">
				Con Free tu tarjeta queda en borrador: solo tú la ves. Cambia a Pro para que tu enlace y tu
				QR funcionen para todos.
			</p>
			<Button
				variant="primary"
				size="sm"
				fullWidth
				class="mt-3"
				href={urlActivarPro(slug)}
				target="_blank"
				rel="external noopener noreferrer"
			>
				Activar Pro por WhatsApp
			</Button>
		</div>
	{/if}
</div>
