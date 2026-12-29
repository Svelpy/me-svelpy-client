<!-- Una vCard de ejemplo, en pequeño: portada con el dibujo de su oficio, persona y accesos. Decorativa -->
<script lang="ts">
	import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
	import { familiaCss, tipografiaPorId } from '#lib/config/tipografiasTarjeta.config.ts';
	import { MailIcon, MapPinIcon, PhoneIcon } from '#lib/icons/outline/index.ts';
	import { DOMINIO_PUBLICO } from '#lib/utils/urlPublica.ts';
	import type { TarjetaDeMuestra } from './mazo.ts';

	let { tarjeta }: { tarjeta: TarjetaDeMuestra } = $props();

	const colores = $derived(TEMAS_TARJETA[tarjeta.preset].colores);
	const tipografia = $derived(tipografiaPorId(tarjeta.tipografia));
	const accesos = [PhoneIcon, MailIcon, MapPinIcon];
</script>

<div
	class="w-60 overflow-hidden rounded-[1.75rem] text-center shadow-[0_28px_50px_-22px_rgb(28_15_30/0.55)] ring-1 ring-black/10"
	style:background={colores.color_fondo}
	style:font-family={familiaCss(tipografia.texto)}
>
	<div class="relative h-24" style:background={colores.color_primario}>
		<svg
			class="absolute inset-0 size-full"
			viewBox="0 0 240 96"
			preserveAspectRatio="xMidYMid slice"
			fill="none"
			stroke={colores.color_destacado}
			stroke-width="3"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			{#if tarjeta.motivo === 'pulso'}
				<path d="M-5 40H62l10-20 16 44 13-32 8 8h35l9-14 12 24 7-10h73" />
			{:else if tarjeta.motivo === 'platos'}
				{#each [[34, 24, 30], [34, 24, 17], [204, 52, 38], [204, 52, 23], [122, 2, 16]] as [cx, cy, r], i (i)}
					<circle {cx} {cy} {r} />
				{/each}
			{:else if tarjeta.motivo === 'lentes'}
				<circle cx="190" cy="34" r="44" />
				<circle cx="190" cy="34" r="27" />
				<path d="M190 -10l22 38M234 34h-44M212 72l-22-38M146 34l22-34" />
				<rect x="18" y="20" width="34" height="34" rx="6" transform="rotate(-14 35 37)" />
			{:else if tarjeta.motivo === 'franjas'}
				<g stroke-width="11" stroke={colores.color_texto_sobre_primario} opacity="0.16">
					{#each { length: 9 } as _, i (i)}
						<path d="M{i * 32 - 40} 106L{i * 32 + 20} -10" />
					{/each}
				</g>
				<path d="M168 20l-18 28h22l-16 30" />
			{:else}
				{#each [14, 34, 54] as y (y)}
					<path d="M-10 {y}q35 -22 70 0t70 0t70 0t70 0" />
				{/each}
			{/if}
		</svg>
	</div>
	<div class="relative -mt-9 flex flex-col items-center px-5 pb-5">
		<span
			class="grid size-[4.5rem] place-items-center rounded-full border-4 text-xl"
			style:border-color={colores.color_fondo}
			style:background={colores.color_secundario}
			style:color={colores.color_texto_sobre_secundario}
			style:font-family={familiaCss(tipografia.titulos)}
			style:font-weight={tipografia.pesoTitulos}
		>
			{tarjeta.iniciales}
		</span>
		<p
			class="mt-3 text-lg leading-tight"
			style:color={colores.color_titulo}
			style:font-family={familiaCss(tipografia.titulos)}
			style:font-weight={tipografia.pesoTitulos}
		>
			{tarjeta.nombre}
		</p>
		<p class="mt-0.5 text-[0.8125rem]" style:color={colores.color_texto_secundario}>
			{tarjeta.cargo}
		</p>
		<span
			class="mt-4 flex h-9 w-full items-center justify-center rounded-full text-[0.8125rem] font-semibold"
			style:background={colores.color_primario}
			style:color={colores.color_texto_sobre_primario}
		>
			Guardar contacto
		</span>
		<div class="mt-3 flex gap-3">
			{#each accesos as Icono, i (i)}
				<span
					class="grid size-10 place-items-center rounded-full"
					style:background={colores.color_fondo_icono}
					style:color={colores.color_icono}
				>
					<Icono class="size-[1.125rem]" />
				</span>
			{/each}
		</div>
		<p class="mt-4 font-mono text-[0.6875rem]" style:color={colores.color_texto_secundario}>
			{DOMINIO_PUBLICO}/{tarjeta.slug}
		</p>
	</div>
</div>
