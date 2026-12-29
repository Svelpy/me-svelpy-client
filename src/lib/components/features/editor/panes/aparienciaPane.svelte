<script lang="ts">
	import { untrack } from 'svelte';
	import { rebasar } from '#lib/utils/cambios.ts';
	import TarjetaFuentes from '../../tarjeta/tarjetaFuentes.svelte';
	import { AlertBox, ColorField, RangeField, SegmentedControl } from '#lib/components/ui/index.ts';
	import { TEMA_PRESETS, TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
	import {
		familiaCss,
		tipografiaPorId,
		TIPOGRAFIAS_TARJETA
	} from '#lib/config/tipografiasTarjeta.config.ts';
	import { FAB_POSICION_LABEL, ICONO_FORMA_LABEL } from '#lib/constants/data.ts';
	import type { TarjetaThemePublico, TemaPreset } from '#lib/interfaces/index.ts';
	import { alert } from '#lib/utils/alert.ts';
	import type { CampoColor } from '#lib/utils/color.ts';
	import { CAMPOS_PRESET, cambiosDeTema, presetCoincidente } from '#lib/utils/temaTarjeta.ts';
	import { tarjetaThemeSchema } from '#lib/zod/tarjetaTheme.schema.ts';
	import AvisoContraste from '../avisoContraste.svelte';
	import Desplegable from '../desplegable.svelte';
	import EditorPanel from '../editorPanel.svelte';
	import { getEditor } from '../estadoEditor.svelte.ts';
	import { EstadoFormulario } from '../estadoFormulario.svelte.ts';

	const editor = getEditor();

	/** Lo editable del tema guardado: valores del preset y tipografía */
	function desdeTarjeta(): TarjetaThemePublico {
		const guardado = editor.tarjeta.theme;
		const tema = { tipografia: guardado.tipografia } as TarjetaThemePublico;
		for (const campo of CAMPOS_PRESET) {
			(tema as unknown as Record<string, unknown>)[campo] = guardado[campo];
		}
		return tema;
	}

	let tema = $state<TarjetaThemePublico>(untrack(desdeTarjeta));
	/** Lo guardado cuando se cargó el formulario: lo distinto es lo que el usuario tocó */
	let base = untrack(desdeTarjeta);

	// Llegó la tarjeta del servidor (otra pestaña u otro dispositivo): lo no tocado toma lo nuevo
	$effect(() => {
		const fresco = desdeTarjeta();
		untrack(() => {
			tema = rebasar(tema, base, fresco);
			base = fresco;
		});
	});
	const estado = new EstadoFormulario();

	/** Solo esto se envía: elegir un preset manda sus colores; cambiar la tipografía, solo ella */
	const cambios = $derived(cambiosDeTema(editor.tarjeta.theme, tema));
	const cambiado = $derived(Object.keys(cambios).length > 0);
	/** El tema que coincide con los colores; null = personalizado */
	const presetActual = $derived(presetCoincidente(tema));

	$effect(() => {
		editor.previsualizar(
			cambiado ? { theme: { ...editor.tarjeta.theme, ...tema } } : null,
			cambiado
		);
	});
	$effect(() => () => editor.previsualizar(null, false));

	/** Un preset reemplaza los colores en la vista previa; la tipografía elegida se conserva */
	function aplicarPreset(preset: TemaPreset) {
		tema = { ...TEMAS_TARJETA[preset].colores, tipografia: tema.tipografia };
	}

	const grupos: { titulo: string; campos: [CampoColor, string][] }[] = [
		{
			titulo: 'Fondo',
			campos: [
				['color_fondo', 'Fondo general'],
				['color_superficie', 'Secciones y tarjetas'],
				['color_borde', 'Bordes y separadores']
			]
		},
		{
			titulo: 'Textos',
			campos: [
				['color_titulo', 'Títulos y nombre'],
				['color_texto', 'Texto principal'],
				['color_texto_secundario', 'Cargo, fechas y etiquetas']
			]
		},
		{
			titulo: 'Botones',
			campos: [
				['color_primario', 'Botón principal y enlaces'],
				['color_texto_sobre_primario', 'Texto del botón principal'],
				['color_secundario', 'Botones secundarios y filtros'],
				['color_texto_sobre_secundario', 'Texto de los secundarios']
			]
		},
		{
			titulo: 'Vitrina',
			campos: [
				['color_precio', 'Precios'],
				['color_destacado', 'Insignia «Destacado»'],
				['color_texto_sobre_destacado', 'Texto de la insignia']
			]
		},
		{
			titulo: 'Íconos',
			campos: [
				['color_icono', 'Íconos de contacto'],
				['color_fondo_icono', 'Fondo de los íconos'],
				['color_icono_social', 'Íconos de redes'],
				['color_fondo_icono_social', 'Fondo de los de redes']
			]
		},
		{
			titulo: 'Botón flotante',
			campos: [
				['color_fab_fondo', 'Fondo del botón'],
				['color_fab_icono', 'Ícono del botón']
			]
		}
	];

	const tipografiaElegida = $derived(tipografiaPorId(tema.tipografia));

	function descartar() {
		tema = desdeTarjeta();
		estado.limpiar();
	}

	function enviar(event: SubmitEvent) {
		event.preventDefault();
		estado.enviar(tarjetaThemeSchema, tema, async (validos) => {
			await editor.guardarTheme(cambiosDeTema(editor.tarjeta.theme, validos));
			tema = desdeTarjeta();
			alert('success', 'Apariencia guardada');
		});
	}

	const colores = $derived(tema);
</script>

<TarjetaFuentes tipografias={TIPOGRAFIAS_TARJETA} precargar={false} />

<EditorPanel
	titulo="Apariencia"
	descripcion="Elige un tema y una letra. Si quieres, ajusta cada color."
	guardado={{
		formulario: 'form-apariencia',
		cambiado,
		enviando: estado.enviando,
		etiqueta: 'Guardar apariencia',
		descartar
	}}
>
	<form id="form-apariencia" onsubmit={enviar} novalidate class="space-y-8">
		{#if estado.error}<AlertBox variant="error">{estado.error}</AlertBox>{/if}

		<fieldset>
			<legend class="font-display text-base font-semibold">Tema de partida</legend>
			<p class="mt-1 text-sm text-light-two_d dark:text-dark-two_d">
				{presetActual
					? `Usas el tema ${TEMAS_TARJETA[presetActual].nombre}. Si cambias un color, pasa a ser tu tema personalizado.`
					: 'Tema personalizado: tus colores no coinciden con ningún tema. Elige uno para volver a empezar.'}
			</p>
			<div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 2xl:grid-cols-5">
				{#each TEMA_PRESETS as preset (preset)}
					{@const c = TEMAS_TARJETA[preset].colores}
					<label class="group relative cursor-pointer">
						<input
							type="radio"
							name="preset"
							value={preset}
							checked={presetActual === preset}
							onchange={() => aplicarPreset(preset)}
							class="peer sr-only"
						/>
						<span
							class="flex flex-col overflow-hidden rounded-2xl border-2 border-light-four/40 transition-colors peer-checked:border-light-three peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-light-three dark:border-dark-one_d dark:peer-checked:border-dark-three"
						>
							<span
								class="flex h-10 items-end gap-1 px-2.5 pb-1.5"
								style:background={c.color_fondo}
							>
								<span class="h-5 w-8 rounded-full" style:background={c.color_primario}></span>
								<span class="h-5 w-5 rounded-full" style:background={c.color_secundario}></span>
								<span class="h-5 w-3 rounded-full" style:background={c.color_destacado}></span>
							</span>
							<span class="px-2.5 py-1.5 text-sm font-semibold">
								{TEMAS_TARJETA[preset].nombre}
							</span>
						</span>
					</label>
				{/each}
			</div>
		</fieldset>

		<fieldset>
			<legend class="font-display text-base font-semibold">Tipografía</legend>
			<div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
				{#each TIPOGRAFIAS_TARJETA as opcion (opcion.id)}
					<label class="relative cursor-pointer">
						<input
							type="radio"
							name="tipografia"
							value={opcion.id}
							bind:group={tema.tipografia}
							class="peer sr-only"
							aria-label="{opcion.nombre}. {opcion.descripcion}"
						/>
						<span
							class="block h-full rounded-2xl border-2 border-light-four/40 px-3 py-2 transition-colors peer-checked:border-light-three peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-light-three dark:border-dark-one_d dark:peer-checked:border-dark-three"
						>
							<span
								class="block truncate text-lg leading-tight"
								style:font-family={familiaCss(opcion.titulos)}
								style:font-weight={opcion.pesoTitulos}
							>
								{editor.tarjeta.nombres}
							</span>
							<span
								class="mt-0.5 block text-xs text-light-two_d dark:text-dark-two_d"
								style:font-family={familiaCss(opcion.texto)}
							>
								{opcion.nombre}
							</span>
						</span>
					</label>
				{/each}
			</div>
			<p class="mt-2 text-xs text-light-two_d dark:text-dark-two_d">
				{tipografiaElegida.nombre}: {tipografiaElegida.descripcion}
			</p>
		</fieldset>

		<section aria-labelledby="colores-titulo">
			<h3 id="colores-titulo" class="font-display text-base font-semibold">Colores y detalles</h3>
			<div class="mt-2 mb-3"><AvisoContraste {colores} /></div>
			<div class="space-y-2">
				{#each grupos as grupo (grupo.titulo)}
					<Desplegable
						titulo={grupo.titulo}
						muestras={grupo.campos.map(([campo]) => tema[campo])}
						forzarAbierto={grupo.campos.some(([campo]) => estado.errores[campo])}
					>
						<div class="grid gap-x-8 gap-y-3 xl:grid-cols-2">
							{#each grupo.campos as [campo, etiqueta] (campo)}
								<ColorField
									label={etiqueta}
									bind:value={tema[campo]}
									error={estado.errores[campo]}
								/>
							{/each}
						</div>
						{#if grupo.titulo === 'Íconos'}
							<SegmentedControl
								label="Forma de los íconos"
								bind:value={tema.icono_forma}
								options={Object.entries(ICONO_FORMA_LABEL).map(([value, label]) => ({
									value: value as typeof tema.icono_forma,
									label
								}))}
							/>
						{/if}
						{#if grupo.titulo === 'Botón flotante'}
							<SegmentedControl
								label="Lado de la pantalla"
								bind:value={tema.fab_posicion}
								options={Object.entries(FAB_POSICION_LABEL).map(([value, label]) => ({
									value: value as typeof tema.fab_posicion,
									label
								}))}
							/>
						{/if}
					</Desplegable>
				{/each}
				<Desplegable
					titulo="Velo de la portada"
					resumen="Intensidad {tema.overlay_opacidad}%"
					muestras={[tema.color_overlay_portada]}
					forzarAbierto={!!(
						estado.errores.color_overlay_portada || estado.errores.overlay_opacidad
					)}
				>
					<ColorField
						label="Velo sobre la foto de portada"
						bind:value={tema.color_overlay_portada}
						error={estado.errores.color_overlay_portada}
					/>
					<RangeField
						label="Intensidad del velo"
						sufijo="%"
						bind:value={tema.overlay_opacidad}
						hint="Más velo = textos más legibles sobre la foto."
					/>
				</Desplegable>
			</div>
		</section>
	</form>
</EditorPanel>
