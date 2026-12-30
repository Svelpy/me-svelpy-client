<script lang="ts">
	import { untrack } from 'svelte';
	import { AlertBox, Button, Input } from '#lib/components/ui/index.ts';
	import { valoresDeRubro } from '#lib/config/rubros.config.ts';
	import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
	import { errorService } from '#lib/services/index.ts';
	import { PREFIJOS_SUGERIDOS } from '#lib/constants/data.ts';
	import { currentRole } from '#lib/stores/index.ts';
	import { alert } from '#lib/utils/alert.ts';
	import { rebasar, soloCambios } from '#lib/utils/cambios.ts';
	import { type SugerenciaTemaRubro, temaAlCambiarRubro } from '#lib/utils/temaTarjeta.ts';
	import { canCambiarSlug } from '#lib/utils/rbac.utils.ts';
	import { DOMINIO_PUBLICO } from '#lib/utils/urlPublica.ts';
	import { tarjetaPerfilSchema } from '#lib/zod/tarjeta.schema.ts';
	import CampoImagen from '../campoImagen.svelte';
	import CampoEnlace from '../campoEnlace.svelte';
	import EditorPanel from '../editorPanel.svelte';
	import { getEditor } from '../estadoEditor.svelte.ts';
	import { EstadoFormulario } from '../estadoFormulario.svelte.ts';
	import PosicionEmpresa from '../posicionEmpresa.svelte';
	import RubroCombobox from '../rubroCombobox.svelte';

	const editor = getEditor();

	/** El formulario tal como está guardado */
	function desdeTarjeta() {
		const t = editor.tarjeta;
		return {
			prefijo: t.prefijo ?? '',
			nombres: t.nombres,
			apellidos: t.apellidos ?? '',
			cargo: t.cargo ?? '',
			rubro: t.rubro,
			empresa: t.nombre_empresa ?? '',
			posicion: t.nombre_empresa_posicion,
			slug: t.slug,
			profile_url: t.profile_url,
			cover_url: t.cover_url,
			logo_empresa_url: t.logo_empresa_url
		};
	}

	let campos = $state(untrack(desdeTarjeta));
	/** Lo guardado cuando se cargó el formulario: lo distinto es lo que el usuario tocó */
	let base = untrack(desdeTarjeta);

	// Llegó la tarjeta del servidor (otra pestaña u otro dispositivo): lo no tocado toma lo nuevo
	$effect(() => {
		const fresco = desdeTarjeta();
		untrack(() => {
			campos = rebasar(campos, base, fresco);
			base = fresco;
		});
	});
	const estado = new EstadoFormulario();
	const listaPrefijos = $props.id();

	const puedeCambiarSlug = $derived(canCambiarSlug($currentRole));

	const datos = $derived({
		prefijo: campos.prefijo.trim() || null,
		nombres: campos.nombres.trim(),
		apellidos: campos.apellidos.trim() || null,
		cargo: campos.cargo.trim() || null,
		rubro: campos.rubro.trim(),
		nombre_empresa: campos.empresa.trim() || null,
		nombre_empresa_posicion: campos.posicion,
		profile_url: campos.profile_url,
		cover_url: campos.cover_url,
		logo_empresa_url: campos.logo_empresa_url
	});

	const cambiado = $derived(
		campos.slug !== editor.tarjeta.slug ||
			(Object.keys(datos) as (keyof typeof datos)[]).some(
				(campo) => datos[campo] !== editor.tarjeta[campo]
			)
	);

	// El espejo muestra los cambios mientras se escriben
	$effect(() => {
		editor.previsualizar(cambiado ? datos : null, cambiado);
	});
	$effect(() => () => editor.previsualizar(null, false));

	function descartar() {
		campos = desdeTarjeta();
		estado.limpiar();
	}

	/** El tema del nuevo rubro, ofrecido cuando la persona ya había elegido el suyo */
	let temaOfrecido = $state<SugerenciaTemaRubro | null>(null);
	let aplicandoTema = $state(false);

	function enviar(event: SubmitEvent) {
		event.preventDefault();
		estado.enviar(tarjetaPerfilSchema, { ...datos, slug: campos.slug }, async (validos) => {
			const { slug: nuevoSlug, ...resto } = validos;
			const rubroAnterior = editor.tarjeta.rubro;
			// Solo viaja lo que cambió: el enlace, además, solo lo cambian los admins
			const cambios = soloCambios(resto, editor.tarjeta);
			const cambiaSlug = puedeCambiarSlug && nuevoSlug !== editor.tarjeta.slug;
			await editor.guardarDatos(cambiaSlug ? { ...cambios, slug: nuevoSlug } : cambios);
			campos = desdeTarjeta();
			const sugerencia =
				'rubro' in cambios
					? temaAlCambiarRubro(editor.tarjeta.theme, rubroAnterior, editor.tarjeta.rubro)
					: null;
			temaOfrecido = sugerencia?.modo === 'ofrecer' ? sugerencia : null;
			if (sugerencia?.modo === 'aplicar') await seguirAlRubro(sugerencia);
			else alert('success', 'Cambios guardados');
		});
	}

	/** El tema todavía era el del rubro anterior: pasa al del nuevo */
	async function seguirAlRubro(sugerencia: SugerenciaTemaRubro) {
		try {
			await editor.guardarTheme(sugerencia.cambios);
			alert(
				'success',
				`Cambios guardados. Tu tarjeta pasó al tema ${TEMAS_TARJETA[sugerencia.preset].nombre}, el de tu rubro.`
			);
		} catch {
			// El perfil sí se guardó; el tema queda como estaba y se ofrece de nuevo
			alert('success', 'Cambios guardados');
			temaOfrecido = sugerencia;
		}
	}

	async function usarTemaOfrecido() {
		if (!temaOfrecido) return;
		aplicandoTema = true;
		try {
			await editor.guardarTheme(temaOfrecido.cambios);
			alert('success', `Tema ${TEMAS_TARJETA[temaOfrecido.preset].nombre} aplicado`);
			temaOfrecido = null;
		} catch (causa) {
			alert('error', errorService.getMessage(causa));
		} finally {
			aplicandoTema = false;
		}
	}

	const bloque = 'space-y-4 border-t border-light-four/40 pt-7 dark:border-dark-one_d';
</script>

<EditorPanel
	titulo="Perfil"
	descripcion="Cómo te presentas: tus imágenes, tu nombre y a qué te dedicas."
	guardado={{ formulario: 'form-perfil', cambiado, enviando: estado.enviando, descartar }}
>
	<form id="form-perfil" onsubmit={enviar} novalidate class="space-y-7">
		{#if estado.error}<AlertBox variant="error">{estado.error}</AlertBox>{/if}
		{#if temaOfrecido}
			{@const nombreTema = TEMAS_TARJETA[temaOfrecido.preset].nombre}
			<AlertBox variant="info" title="¿Quieres el tema de tu nuevo rubro?">
				Para {editor.tarjeta.rubro} sugerimos el tema {nombreTema}. No cambiamos el tuyo porque lo
				elegiste tú.
				<div class="mt-3 flex flex-wrap gap-2">
					<Button size="sm" variant="secondary" loading={aplicandoTema} onclick={usarTemaOfrecido}>
						Usar el tema {nombreTema}
					</Button>
					<Button size="sm" variant="ghost" onclick={() => (temaOfrecido = null)}>
						Dejar el mío
					</Button>
				</div>
			</AlertBox>
		{/if}

		<div class="@container">
			<div class="grid grid-cols-2 gap-4 @lg:grid-cols-[minmax(0,1fr)_9rem]">
				<CampoImagen
					id="portada"
					label="Portada"
					tipo="portada"
					forma="portada"
					hint="Horizontal. Va detrás de tu foto."
					bind:value={campos.cover_url}
					class="col-span-2 @lg:col-span-1"
				/>
				<CampoImagen
					id="foto-perfil"
					label="Foto de perfil"
					tipo="perfil"
					hint="Tu cara al centro."
					bind:value={campos.profile_url}
				/>
			</div>
		</div>

		<fieldset class={bloque}>
			<legend class="float-left w-full font-display text-base font-semibold">
				Nombre y profesión
			</legend>
			<div class="clear-both grid gap-4 sm:grid-cols-[7rem_1fr_1fr]">
				<Input
					label="Prefijo"
					list={listaPrefijos}
					placeholder="Dra."
					maxlength={30}
					bind:value={campos.prefijo}
					error={estado.errores.prefijo}
				/>
				<Input
					label="Nombres"
					required
					maxlength={150}
					bind:value={campos.nombres}
					error={estado.errores.nombres}
				/>
				<Input
					label="Apellidos"
					maxlength={150}
					bind:value={campos.apellidos}
					error={estado.errores.apellidos}
				/>
			</div>
			<datalist id={listaPrefijos}>
				{#each PREFIJOS_SUGERIDOS as opcion (opcion)}<option value={opcion}></option>{/each}
			</datalist>
			<div class="grid gap-4 sm:grid-cols-2">
				<Input
					label="Cargo"
					placeholder={valoresDeRubro(campos.rubro).ejemploCargo}
					hint="Se ve bajo tu nombre."
					maxlength={150}
					bind:value={campos.cargo}
					error={estado.errores.cargo}
				/>
				<RubroCombobox
					bind:value={campos.rubro}
					hint="Se ve bajo tu cargo y ayuda a Google a clasificarte."
					error={estado.errores.rubro}
				/>
			</div>
		</fieldset>

		<fieldset class={bloque}>
			<legend class="float-left w-full font-display text-base font-semibold">Empresa</legend>
			<div class="clear-both grid gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
				<CampoImagen
					id="logo"
					label="Logo de la empresa"
					tipo="logo"
					entera
					bind:value={campos.logo_empresa_url}
				/>
				<Input
					label="Nombre de la empresa"
					placeholder="Tu negocio, estudio o marca"
					maxlength={200}
					bind:value={campos.empresa}
					error={estado.errores.nombre_empresa}
					class="self-center"
				/>
			</div>
			<PosicionEmpresa
				bind:value={campos.posicion}
				hayNombre={!!datos.nombre_empresa}
				hayLogo={!!campos.logo_empresa_url}
			/>
		</fieldset>

		<div class={bloque}>
			{#if puedeCambiarSlug}
				<!-- Solo los admins cambian el enlace -->
				<CampoEnlace
					bind:value={campos.slug}
					required
					actual={editor.tarjeta.slug}
					pistas={[campos.apellidos, campos.rubro]}
					hint="Los QR siguen funcionando, pero los enlaces que ya compartió dejan de abrir."
					error={estado.errores.slug}
				/>
			{:else}
				<div>
					<p class="text-sm font-medium">Enlace de la tarjeta</p>
					<p class="mt-1.5 font-mono text-[0.9375rem] break-all">
						{DOMINIO_PUBLICO}/{editor.tarjeta.slug}
					</p>
					<p class="mt-1 text-xs text-light-two_d dark:text-dark-two_d">
						Para cambiarlo, escríbenos: los enlaces que ya compartiste dejarían de abrir.
					</p>
				</div>
			{/if}
		</div>
	</form>
</EditorPanel>
