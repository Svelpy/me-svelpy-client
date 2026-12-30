<script lang="ts">
	import { untrack } from 'svelte';
	import { AlertBox, TextArea } from '#lib/components/ui/index.ts';
	import { lugarDeRubro } from '#lib/config/rubros.config.ts';
	import { alert } from '#lib/utils/alert.ts';
	import { rebasar, soloCambios } from '#lib/utils/cambios.ts';
	import { tarjetaDatosSchema } from '#lib/zod/tarjeta.schema.ts';
	import CampoImagen from '../campoImagen.svelte';
	import EditorPanel from '../editorPanel.svelte';
	import { getEditor } from '../estadoEditor.svelte.ts';
	import { EstadoFormulario } from '../estadoFormulario.svelte.ts';
	import TituloSeccion from '../tituloSeccion.svelte';

	const editor = getEditor();

	/** El formulario tal como está guardado */
	const desdeTarjeta = () => ({
		texto: editor.tarjeta.acerca_de_mi ?? '',
		foto: editor.tarjeta.photo_usuario_url
	});

	let campos = $state(untrack(desdeTarjeta));
	/** Lo guardado cuando se cargó el formulario: lo distinto es lo que el usuario tocó */
	let base = untrack(desdeTarjeta);
	const estado = new EstadoFormulario();
	const esquema = tarjetaDatosSchema.pick({ acerca_de_mi: true, photo_usuario_url: true });

	// Llegó la tarjeta del servidor (otra pestaña u otro dispositivo): lo no tocado toma lo nuevo
	$effect(() => {
		const fresco = desdeTarjeta();
		untrack(() => {
			campos = rebasar(campos, base, fresco);
			base = fresco;
		});
	});

	const datos = $derived({
		acerca_de_mi: campos.texto.trim() || null,
		photo_usuario_url: campos.foto
	});
	const cambiado = $derived(
		datos.acerca_de_mi !== editor.tarjeta.acerca_de_mi ||
			datos.photo_usuario_url !== editor.tarjeta.photo_usuario_url
	);

	$effect(() => {
		editor.previsualizar(cambiado ? datos : null, cambiado);
	});
	$effect(() => () => editor.previsualizar(null, false));

	function leerGuardado() {
		campos = desdeTarjeta();
	}

	function descartar() {
		leerGuardado();
		estado.limpiar();
	}

	function enviar(event: SubmitEvent) {
		event.preventDefault();
		estado.enviar(esquema, datos, async (validos) => {
			// Solo viaja lo que cambió
			await editor.guardarDatos(soloCambios(validos, editor.tarjeta));
			leerGuardado();
			alert('success', 'Cambios guardados');
		});
	}
</script>

<EditorPanel
	titulo="Acerca de mí"
	descripcion="Quién eres y cómo trabajas. Escríbelo como se lo contarías a un cliente."
	guardado={{ formulario: 'form-acerca', cambiado, enviando: estado.enviando, descartar }}
>
	<TituloSeccion clave="acerca" />
	<form id="form-acerca" onsubmit={enviar} novalidate class="mt-6 space-y-4">
		{#if estado.error}<AlertBox variant="error">{estado.error}</AlertBox>{/if}
		<CampoImagen
			id="foto-presentacion"
			label="Foto de presentación"
			tipo="agenda"
			hint="Acompaña tu texto en la tarjeta. Puede ser una foto tuya trabajando o de tu {lugarDeRubro(
				editor.tarjeta.rubro
			)}."
			bind:value={campos.foto}
			error={estado.errores.photo_usuario_url}
		/>
		<TextArea
			label="Tu presentación"
			rows={8}
			maxlength={1500}
			contador
			hint="Dos o tres párrafos cortos se leen mejor en el celular."
			bind:value={campos.texto}
			error={estado.errores.acerca_de_mi}
		/>
	</form>
</EditorPanel>
