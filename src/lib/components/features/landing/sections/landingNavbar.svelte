<script lang="ts">
	import { resolve } from '$app/paths';
	import SelectorTema from '#lib/components/ui/selectorTema.svelte';
	import { Menu2Icon, WhatsappIcon, XMarkIcon } from '#lib/icons/outline/index.ts';
	import { LandingButton } from '../ui/index.ts';
	import { CTA_CREAR, CTA_SOLICITAR, LANDING_LINKS, LOGOS, NAV_LINKS } from '../landing.content.ts';

	let abierto = $state(false);

	function cerrar() {
		abierto = false;
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && abierto) cerrar();
	}
</script>

<svelte:window {onkeydown} />

<header
	class="fixed inset-x-0 top-0 z-50 border-b border-line bg-white/90 backdrop-blur-md dark:border-plum-800 dark:bg-plum-900/90"
>
	<nav
		aria-label="Principal"
		class="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8"
	>
		<a
			href={resolve('/')}
			class="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink dark:focus-visible:outline-white"
		>
			<!-- Letras ciruela en modo claro, blancas en modo oscuro -->
			<img
				src={LOGOS.isotipoClaro}
				alt="ME"
				class="h-7 w-auto dark:hidden"
				width="48"
				height="28"
			/>
			<img
				src={LOGOS.isotipoOscuro}
				alt="ME"
				class="hidden h-7 w-auto dark:block"
				width="48"
				height="28"
			/>
		</a>

		<ul class="mx-auto hidden items-center gap-1 lg:flex">
			{#each NAV_LINKS as link (link.href)}
				<li>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- ancla de la misma página: no es una ruta de la app -->
					<a
						href={link.href}
						class="inline-flex h-10 items-center rounded-full px-3.5 text-sm text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink dark:text-plum-400 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-white"
					>
						{link.label}
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</li>
			{/each}
		</ul>

		<div class="ml-auto flex items-center gap-1.5 lg:ml-0">
			<SelectorTema
				class="size-10 text-ink hover:bg-ink/5 hover:text-ink focus-visible:outline-offset-2 focus-visible:outline-ink dark:text-white dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-white"
			/>
			<LandingButton
				href={LANDING_LINKS.iniciarSesion}
				variant="ghost"
				size="sm"
				class="hidden sm:inline-flex"
			>
				Iniciar sesión
			</LandingButton>
			<LandingButton href={LANDING_LINKS.registro} size="sm">
				{CTA_CREAR}
			</LandingButton>
			<button
				type="button"
				class="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:hidden dark:text-white dark:hover:bg-white/10 dark:focus-visible:outline-white"
				aria-expanded={abierto}
				aria-controls="menu-movil"
				aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
				onclick={() => (abierto = !abierto)}
			>
				{#if abierto}
					<XMarkIcon class="size-5" />
				{:else}
					<Menu2Icon class="size-5" />
				{/if}
			</button>
		</div>
	</nav>

	{#if abierto}
		<div
			id="menu-movil"
			class="border-t border-line bg-white px-4 pt-2 pb-6 lg:hidden dark:border-plum-800 dark:bg-plum-900"
		>
			<ul class="flex flex-col">
				{#each NAV_LINKS as link (link.href)}
					<li>
						<!-- eslint-disable svelte/no-navigation-without-resolve -- ancla de la misma página: no es una ruta de la app -->
						<a
							href={link.href}
							onclick={cerrar}
							class="flex h-12 items-center rounded-xl px-2 font-display text-lg font-medium text-ink hover:bg-mist focus-visible:outline-2 focus-visible:outline-ink dark:text-white dark:hover:bg-plum-950 dark:focus-visible:outline-white"
						>
							{link.label}
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					</li>
				{/each}
			</ul>
			<div class="mt-4 flex flex-col gap-2.5">
				<LandingButton
					href={LANDING_LINKS.iniciarSesion}
					variant="secondary"
					class="w-full sm:hidden"
				>
					Iniciar sesión
				</LandingButton>
				<LandingButton href={LANDING_LINKS.solicitarMe} external variant="secondary" class="w-full">
					<WhatsappIcon class="size-5 shrink-0" />
					{CTA_SOLICITAR}
				</LandingButton>
			</div>
		</div>
	{/if}
</header>
