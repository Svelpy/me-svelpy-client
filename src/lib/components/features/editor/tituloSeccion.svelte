<!--
	Cabecera de una sección en el editor: si se muestra en la tarjeta y con qué título. El título casi
	nunca se cambia, así que su campo aparece solo al pedirlo.
-->
<script lang="ts">
	import { Button, Input, Switch } from '#lib/components/ui/index.ts';
	import { SECCIONES_TARJETA } from '#lib/config/seccionesTarjeta.config.ts';
	import type { SeccionClave, TarjetaSeccion } from '#lib/interfaces/index.ts';
	import { errorService } from '#lib/services/index.ts';
	import { alert } from '#lib/utils/alert.ts';
	import { ordenar, tituloSeccion } from '#lib/utils/tarjeta.ts';
	import { getEditor } from './estadoEditor.svelte.ts';

	interface Props {
		clave: SeccionClave;
	}

	let { clave }: Props = $props();

	const editor = getEditor();
	const seccion = $derived(editor.tarjeta.secciones.find((s) => s.clave === clave));
	let editando = $state(false);
	let titulo = $state('');
	let guardando = $state(false);
	let error = $state('');

	/** La API recibe siempre las 8 secciones juntas */
	async function guardarSeccion(cambios: Partial<TarjetaSeccion>): Promise<boolean> {
		if (!seccion) return false;
		const id = seccion.id;
		guardando = true;
		error = '';
		try {
			await editor.guardarSecciones(
				ordenar(editor.tarjeta.secciones).map((s) => (s.id === id ? { ...s, ...cambios } : s))
			);
			return true;
		} catch (causa) {
			const errores = errorService.getFieldErrors(causa);
			const propio = Object.entries(errores).find(([campo]) => campo.endsWith('titulo'));
			error = propio?.[1] ?? errorService.getMessage(causa);
			if (!editando) alert('error', error);
			return false;
		} finally {
			guardando = false;
		}
	}

	function empezar() {
		titulo = seccion?.titulo ?? '';
		error = '';
		editando = true;
	}

	async function enviar(event: SubmitEvent) {
		event.preventDefault();
		if (await guardarSeccion({ titulo: titulo.trim() || null })) {
			editando = false;
			alert('success', 'Título guardado');
		}
	}
</script>

{#if seccion}
	<div
		class={[
			'rounded-2xl border px-4 py-3',
			seccion.is_visible
				? 'border-light-four/50 dark:border-dark-one_d'
				: 'border-light-warning/70 bg-light-warning/10 dark:border-dark-warning/70 dark:bg-dark-warning/10'
		]}
	>
		<div class="flex items-center justify-between gap-4">
			<p class="min-w-0 text-sm">
				<span class="block font-semibold">
					{seccion.is_visible ? 'Visible en tu tarjeta' : 'Sección oculta'}
				</span>
				<span class="block text-xs text-light-two_d dark:text-dark-two_d">
					{seccion.is_visible
						? `Con el título «${tituloSeccion(seccion)}».`
						: 'Lo que cargues aquí no se verá hasta que la muestres.'}
				</span>
			</p>
			<Switch
				label="Mostrar esta sección"
				etiquetaOculta
				checked={seccion.is_visible}
				disabled={guardando}
				onchange={(is_visible) => guardarSeccion({ is_visible })}
			/>
		</div>

		{#if editando}
			<form onsubmit={enviar} novalidate class="mt-3 space-y-2">
				<Input
					label="Título de la sección"
					placeholder={SECCIONES_TARJETA[clave].titulo}
					hint="Si lo dejas vacío, la tarjeta muestra «{SECCIONES_TARJETA[clave].titulo}»."
					maxlength={80}
					bind:value={titulo}
					{error}
				/>
				<div class="flex justify-end gap-2">
					<Button variant="ghost" size="sm" onclick={() => (editando = false)}>Cancelar</Button>
					<Button type="submit" variant="secondary" size="sm" loading={guardando}>
						Guardar título
					</Button>
				</div>
			</form>
		{:else}
			<button
				type="button"
				onclick={empezar}
				class="mt-1.5 rounded text-xs font-semibold text-light-two_d underline decoration-light-four underline-offset-4 hover:text-light-two focus-visible:outline-2 focus-visible:outline-light-three dark:text-dark-two_d dark:decoration-dark-four dark:hover:text-dark-two dark:focus-visible:outline-dark-three"
			>
				Cambiar título
			</button>
		{/if}
	</div>
{/if}
