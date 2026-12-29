<!--
	El color de la tarjeta del frente, desvanecido hacia el formulario para que las dos mitades no se
	corten. Va dentro del lado de las tarjetas; la rejilla que lo contiene necesita `isolate`.
-->
<script lang="ts">
	/** `vertical`: en móvil baja desde arriba; si no, entra desde la derecha */
	let { tono, vertical = false }: { tono: string; vertical?: boolean } = $props();
</script>

<div
	class={[
		'pointer-events-none absolute -z-10 bg-[color-mix(in_oklab,var(--tono)_20%,var(--color-light-one))] transition-colors duration-700 dark:bg-[color-mix(in_oklab,var(--tono)_22%,var(--color-dark-one))]',
		vertical
			? 'inset-x-0 -top-[50vh] -bottom-16 mask-[linear-gradient(to_top,transparent,black_16rem)]'
			: 'inset-y-0 right-0 -left-3/5 mask-[linear-gradient(to_right,transparent,rgb(0_0_0/0.12)_20%,rgb(0_0_0/0.5)_45%,rgb(0_0_0/0.88)_65%,black_80%)]'
	]}
	style:--tono={tono}
	aria-hidden="true"
></div>
