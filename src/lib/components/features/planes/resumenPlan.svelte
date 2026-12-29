<!--
	El plan del user en pocas líneas, al pie del índice del editor. Callado mientras todo está bien;
	con Free, un plan que vence pronto o uno vencido, dice qué pasa con la tarjeta y da la acción
	(WhatsApp de ventas). Reemplaza a los avisos grandes que ocupaban el ancho de la página.
-->
<script lang="ts">
	import { estadoPlan, type CuentaConPlan } from '#lib/config/planes.config.ts';
	import { SparklesIcon } from '#lib/icons/outline/index.ts';
	import { cn } from '#lib/utils/cn.ts';
	import { formatVencimiento, textoDiasRestantes, urlActivarPro } from '#lib/utils/plan.ts';

	interface Props {
		cuenta: CuentaConPlan;
		/** Para el mensaje de WhatsApp */
		slug?: string;
		class?: string;
	}

	let { cuenta, slug, class: className }: Props = $props();

	const estado = $derived(estadoPlan(cuenta));
	const fecha = $derived(formatVencimiento(cuenta.plan_vence_at));

	const contenido = $derived.by(() => {
		switch (estado.tipo) {
			case 'free':
				return {
					titulo: `Plan ${cuenta.plan.nombre}`,
					detalle: 'Arma tu tarjeta completa. Para publicarla, activa Pro.',
					accion: 'Activar Pro',
					renovar: false,
					aviso: false
				};
			case 'vencido':
				return {
					titulo: `Tu plan ${cuenta.plan.nombre} venció`,
					detalle: `Desde el ${fecha} tu tarjeta no se ve.`,
					accion: 'Renovar Pro',
					renovar: true,
					aviso: true
				};
			case 'vigente':
				return estado.vencePronto
					? {
							titulo: `Tu plan ${cuenta.plan.nombre} vence ${textoDiasRestantes(estado.dias)}`,
							detalle: `El ${fecha} tu tarjeta vuelve a borrador.`,
							accion: 'Renovar',
							renovar: true,
							aviso: true
						}
					: {
							titulo: `Plan ${cuenta.plan.nombre}`,
							detalle: `Activo hasta el ${fecha}.`,
							accion: null,
							renovar: false,
							aviso: false
						};
		}
	});
</script>

<section
	aria-label="Tu plan"
	class={cn(
		'rounded-2xl border p-3.5 text-sm',
		contenido.aviso
			? 'border-light-warning/45 bg-light-warning/8 dark:border-dark-warning/40 dark:bg-dark-warning/8'
			: 'border-light-four/40 dark:border-dark-one_d',
		className
	)}
>
	<p class="flex items-center gap-2 font-semibold text-light-two dark:text-dark-two">
		{#if contenido.aviso}
			<span
				class="size-1.5 shrink-0 rounded-full bg-light-warning dark:bg-dark-warning"
				aria-hidden="true"
			></span>
		{:else if estado.tipo === 'free'}
			<SparklesIcon class="size-4 shrink-0 text-light-accent dark:text-dark-accent" />
		{/if}
		{contenido.titulo}
	</p>
	<p class="mt-1 text-[0.8125rem] leading-snug text-light-two_d dark:text-dark-two_d">
		{contenido.detalle}
	</p>
	{#if contenido.accion}
		<a
			href={urlActivarPro(slug, contenido.renovar)}
			target="_blank"
			rel="external noopener noreferrer"
			class="mt-2.5 inline-flex items-center rounded-md text-[0.8125rem] font-semibold text-light-two underline decoration-light-accent decoration-2 underline-offset-4 transition-colors hover:decoration-light-two focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-three dark:text-dark-two dark:decoration-dark-accent dark:hover:decoration-dark-two dark:focus-visible:outline-dark-three"
		>
			{contenido.accion}
		</a>
	{/if}
</section>
