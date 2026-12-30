<!--
	Botón/enlace con forma de cápsula, exclusivo de la landing (paleta de svelpy.com).
	Si recibe `href` se renderiza como <a>; si no, como <button>.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils/cn.ts';

	type Variant = 'primary' | 'secondary' | 'ghost';
	type Tone = 'light' | 'dark';
	type Size = 'sm' | 'md' | 'lg';

	type Props = {
		variant?: Variant;
		/**
		 * Fondo sobre el que se dibuja el botón: `light` es el fondo de la página (blanco o ciruela
		 * según el modo); `dark`, una superficie que siempre es ciruela.
		 */
		tone?: Tone;
		size?: Size;
		href?: string;
		/** Abre en otra pestaña con `rel="noopener noreferrer"` (WhatsApp, sitios externos). */
		external?: boolean;
		class?: string;
		children: Snippet;
	} & Omit<HTMLAnchorAttributes & HTMLButtonAttributes, 'class' | 'children'>;

	let {
		variant = 'primary',
		tone = 'light',
		size = 'md',
		href,
		external = false,
		class: className = '',
		type = 'button',
		children,
		...rest
	}: Props = $props();

	const base =
		'inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-sans font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[3px] disabled:pointer-events-none disabled:opacity-50';

	const sizes: Record<Size, string> = {
		sm: 'h-10 px-4 text-sm',
		md: 'h-12 px-6 text-base',
		lg: 'h-14 px-7 text-[1.0625rem]'
	};

	// Como en svelpy.com: texto blanco sobre un naranja algo más oscuro que el de marca (4,7:1, AA),
	// en ambos modos. El secundario es solo borde y el fantasma, solo texto.
	const variants: Record<Variant, Record<Tone, string>> = {
		primary: {
			light:
				'bg-secondary-600 text-white hover:bg-secondary-700 focus-visible:outline-ink dark:focus-visible:outline-white',
			dark: 'bg-secondary-600 text-white hover:bg-secondary-700 focus-visible:outline-white'
		},
		secondary: {
			light:
				'border-[1.5px] border-line bg-white text-ink hover:border-ink focus-visible:outline-ink dark:border-plum-700 dark:bg-transparent dark:text-white dark:hover:border-white dark:focus-visible:outline-white',
			dark: 'border-[1.5px] border-white/30 text-white hover:border-white focus-visible:outline-white'
		},
		ghost: {
			light:
				'text-muted hover:bg-ink/5 hover:text-ink focus-visible:outline-ink dark:text-plum-400 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-white',
			dark: 'text-plum-300 hover:bg-white/10 hover:text-white focus-visible:outline-white'
		}
	};

	const classes = $derived(cn(base, sizes[size], variants[variant][tone], className));
</script>

{#if href}
	<!-- eslint-disable svelte/no-navigation-without-resolve -- href ya resuelto por quien llama (anclas, externos o resolve()) -->
	<a
		{href}
		class={classes}
		target={external ? '_blank' : undefined}
		rel={external ? 'noopener noreferrer' : undefined}
		{...rest as HTMLAnchorAttributes}
	>
		{@render children()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button {type} class={classes} {...rest as HTMLButtonAttributes}>
		{@render children()}
	</button>
{/if}
