<!--
	Una imagen de la tarjeta como baldosa: se ve lo que hay y se cambia, quita o suelta un archivo
	encima. Ocupa lo mismo vacía o llena, así varias caben en una fila.
-->
<script lang="ts">
	import { PhotoPlusIcon, TrashIcon } from '#lib/icons/outline/index.ts';
	import type { ImagenTipo } from '#lib/interfaces/index.ts';
	import { FORMATOS_IMAGEN } from '#lib/utils/imagen.ts';
	import { errorService, imagenService } from '#lib/services/index.ts';

	interface Props {
		id: string;
		label: string;
		hint?: string;
		/** Define el tamaño al que se achica antes de subirla */
		tipo: ImagenTipo;
		/** URL guardada (null = sin imagen) */
		value: string | null;
		error?: string;
		onchange?: (url: string | null) => void;
		/** Proporción en la que se ve en la tarjeta */
		forma?: 'cuadrada' | 'portada' | 'enlace';
		/** Logos y QR se ven enteros; las fotos llenan el espacio */
		entera?: boolean;
		class?: string;
	}

	let {
		id,
		label,
		hint,
		tipo,
		value = $bindable(),
		error,
		onchange,
		forma = 'cuadrada',
		entera = false,
		class: className
	}: Props = $props();

	const formas = {
		cuadrada: 'aspect-square max-w-36',
		// Con espacio, a la altura de las fotos que van a su lado
		portada: 'aspect-[16/7] w-full @lg:aspect-auto @lg:h-36',
		enlace: 'aspect-[1200/630] w-full max-w-sm'
	};

	let subiendo = $state(false);
	let errorSubida = $state('');
	let arrastrando = $state(false);
	const mensaje = $derived(errorSubida || error);

	/** La imagen se sube al elegirla; el formulario guarda solo su URL */
	async function subir(elegido: File | undefined) {
		if (!elegido || subiendo) return;
		subiendo = true;
		errorSubida = '';
		try {
			const { url } = await imagenService.subir(elegido, tipo);
			value = url;
			onchange?.(url);
		} catch (causa) {
			errorSubida = errorService.getMessage(causa);
		} finally {
			subiendo = false;
		}
	}

	function quitar() {
		value = null;
		onchange?.(null);
	}

	const pastilla =
		'inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-light-one/95 text-xs font-semibold text-light-two shadow-sm hover:bg-light-one dark:bg-dark-one/95 dark:text-dark-two dark:hover:bg-dark-one';
</script>

<div class={className}>
	<label for={id} class="block text-sm font-medium">{label}</label>
	<div
		role="presentation"
		ondragover={(event) => {
			event.preventDefault();
			arrastrando = true;
		}}
		ondragleave={() => (arrastrando = false)}
		ondrop={(event) => {
			event.preventDefault();
			arrastrando = false;
			subir(event.dataTransfer?.files?.[0]);
		}}
		class={[
			'relative mt-1.5 overflow-hidden rounded-2xl bg-light-one_d has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-light-three dark:bg-dark-one_d dark:has-[:focus-visible]:outline-dark-three',
			formas[forma],
			!value && 'border-2 border-dashed border-light-four dark:border-dark-four',
			arrastrando && 'outline-2 outline-light-three dark:outline-dark-three',
			mensaje && 'border-2 border-light-error dark:border-dark-error'
		]}
	>
		{#if value}
			<img
				src={value}
				alt="{label}: imagen actual"
				class={['size-full', entera ? 'bg-white object-contain p-2' : 'object-cover']}
			/>
		{/if}
		<input
			{id}
			type="file"
			accept={FORMATOS_IMAGEN}
			disabled={subiendo}
			class="sr-only"
			aria-describedby={mensaje ? `${id}-error` : hint ? `${id}-hint` : undefined}
			aria-invalid={mensaje ? true : undefined}
			onchange={(event) => {
				subir(event.currentTarget.files?.[0]);
				// Permite volver a elegir el mismo archivo después de quitarlo
				event.currentTarget.value = '';
			}}
		/>
		{#if !value || subiendo}
			<label
				for={id}
				class={[
					'absolute inset-0 grid cursor-pointer place-content-center justify-items-center gap-1 text-sm font-medium text-light-two_d hover:text-light-two dark:text-dark-two_d dark:hover:text-dark-two',
					value && 'bg-light-one/85 dark:bg-dark-one/85'
				]}
			>
				<PhotoPlusIcon class="size-6" />
				<span aria-live="polite">{subiendo ? 'Subiendo…' : 'Subir'}</span>
			</label>
		{:else}
			<div class="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1">
				<label for={id} class="{pastilla} px-2.5">Cambiar</label>
				<!-- El nombre va como texto oculto: así `label` solo nombra al campo de archivo -->
				<button type="button" onclick={quitar} class="{pastilla} w-8" title="Quitar imagen">
					<TrashIcon class="size-4" />
					<span class="sr-only">Quitar {label}</span>
				</button>
			</div>
		{/if}
	</div>
	{#if mensaje}
		<p id="{id}-error" class="mt-1.5 text-xs font-medium text-light-error dark:text-dark-error">
			{mensaje}
		</p>
	{:else if hint}
		<p id="{id}-hint" class="mt-1.5 text-xs text-light-two_d dark:text-dark-two_d">{hint}</p>
	{/if}
</div>
