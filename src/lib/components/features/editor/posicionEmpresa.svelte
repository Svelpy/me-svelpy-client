<!--
	Dónde se muestra la empresa (`nombre_empresa_posicion`): cinco dibujos de la cabecera de la
	tarjeta, con la marca en su lugar, y una frase que dice qué se verá con lo que ya tiene cargado.
-->
<script lang="ts">
	import { NOMBRE_EMPRESA_POSICION_LABEL } from '#lib/constants/data.ts';
	import type { NombreEmpresaPosicion } from '#lib/interfaces/index.ts';

	interface Props {
		value: NombreEmpresaPosicion;
		hayNombre: boolean;
		hayLogo: boolean;
	}

	let { value = $bindable(), hayNombre, hayLogo }: Props = $props();

	const name = $props.id();
	const POSICIONES: NombreEmpresaPosicion[] = ['arriba', 'abajo', 'izquierda', 'derecha', 'oculto'];

	const EXPLICACION: Record<NombreEmpresaPosicion, string> = {
		arriba: 'Logo y nombre sobre la portada.',
		abajo: 'Logo y nombre juntos, debajo de tu cargo.',
		izquierda: 'Tu logo a la izquierda de la foto y el nombre bajo tu cargo.',
		derecha: 'Tu logo a la derecha de la foto y el nombre bajo tu cargo.',
		oculto: 'La tarjeta no muestra ni el nombre ni el logo de tu empresa.'
	};

	/** Si a la posición elegida le falta algo para verse, se dice; si no, qué se verá */
	const aviso = $derived.by(() => {
		if (value === 'oculto') return EXPLICACION.oculto;
		if (!hayNombre && !hayLogo) return 'Escribe el nombre de tu empresa o sube su logo.';
		if ((value === 'izquierda' || value === 'derecha') && !hayLogo) {
			return 'Junto a la foto va tu logo: súbelo para verlo ahí.';
		}
		if (!hayLogo) return 'Por ahora se ve solo el nombre. Sube el logo para que vayan juntos.';
		if (!hayNombre) return 'Por ahora se ve solo el logo. Escribe el nombre para que vayan juntos.';
		return EXPLICACION[value];
	});

	const marca = 'absolute rounded-[3px] bg-light-three dark:bg-dark-three';
</script>

<fieldset class="min-w-0">
	<legend class="text-sm font-medium">Dónde se muestra la empresa</legend>
	<div class="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
		{#each POSICIONES as posicion (posicion)}
			<label class="relative cursor-pointer">
				<input
					type="radio"
					{name}
					value={posicion}
					bind:group={value}
					class="peer sr-only"
					aria-label={NOMBRE_EMPRESA_POSICION_LABEL[posicion]}
				/>
				<span
					class="flex h-full flex-col gap-1.5 rounded-xl border-2 border-light-four/40 p-1.5 peer-checked:border-light-three peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-light-three dark:border-dark-one_d dark:peer-checked:border-dark-three"
				>
					<!-- Cabecera en miniatura: portada, foto, nombre y cargo -->
					<span
						class="relative block h-[4.5rem] overflow-hidden rounded-lg bg-light-one_d dark:bg-dark-one_d"
						aria-hidden="true"
					>
						<span class="absolute inset-x-0 top-0 h-6 bg-light-four/45 dark:bg-dark-four/45"></span>
						<span
							class="absolute top-2.5 left-1/2 size-7 -translate-x-1/2 rounded-full border-2 border-light-one_d bg-light-four dark:border-dark-one_d dark:bg-dark-four"
						></span>
						<span
							class="absolute top-[2.65rem] left-1/2 h-1.5 w-11 -translate-x-1/2 rounded-full bg-light-four/80 dark:bg-dark-four/80"
						></span>
						<span
							class="absolute top-[3.25rem] left-1/2 h-1 w-7 -translate-x-1/2 rounded-full bg-light-four/50 dark:bg-dark-four/50"
						></span>
						{#if posicion === 'arriba'}
							<span class="{marca} top-1 left-1 size-2.5"></span>
							<span class="{marca} top-1.5 left-4 h-1.5 w-6"></span>
						{:else if posicion === 'abajo'}
							<span class="{marca} top-[3.75rem] left-[calc(50%-1.1rem)] size-2.5"></span>
							<span class="{marca} top-[3.9rem] left-[calc(50%-0.4rem)] h-1.5 w-6"></span>
						{:else if posicion === 'izquierda'}
							<span class="{marca} top-6 left-[calc(50%-1.25rem)] size-3"></span>
						{:else if posicion === 'derecha'}
							<span class="{marca} top-6 left-[calc(50%+0.5rem)] size-3"></span>
						{/if}
					</span>
					<span class="text-center text-xs leading-snug font-medium text-balance">
						{NOMBRE_EMPRESA_POSICION_LABEL[posicion]}
					</span>
				</span>
			</label>
		{/each}
	</div>
	<p class="mt-2 text-xs text-light-two_d dark:text-dark-two_d" aria-live="polite">{aviso}</p>
</fieldset>
