<script lang="ts">
	import { ICONOS_RED } from '../../tarjeta/iconosRed';
	import { Button, Input } from '#lib/components/ui/index.ts';
	import { LIMITES_TARJETA } from '#lib/constants/limites.ts';
	import { RED_SOCIAL_LABEL, REDES_AGENDA } from '#lib/constants/data.ts';
	import { LinkIcon, ShareIcon } from '#lib/icons/outline/index.ts';
	import type { TarjetaSocial, TarjetaSocialInput } from '#lib/interfaces/index.ts';
	import { alert } from '#lib/utils/alert.ts';
	import {
		detectarRedSocial,
		urlSinProtocolo,
		usuarioDesdeUrl,
		websiteUrl
	} from '#lib/utils/contacto.ts';
	import { ordenar } from '#lib/utils/tarjeta.ts';
	import { tarjetaSocialSchema } from '#lib/zod/tarjetaSocial.schema.ts';
	import EditorPanel from '../editorPanel.svelte';
	import { getEditor } from '../estadoEditor.svelte.ts';
	import { EstadoFormulario } from '../estadoFormulario.svelte.ts';
	import RedForm from '../formularios/redForm.svelte';
	import PanelLista from '../panelLista.svelte';
	import TituloSeccion from '../tituloSeccion.svelte';

	const editor = getEditor();
	const servicio = editor.servicioLista<'redes', TarjetaSocialInput>('redes');

	// ── Lo común: pegar el enlace y listo ──
	let enlace = $state('');
	const rapido = new EstadoFormulario();
	const lleno = $derived(editor.tarjeta.redes.length >= LIMITES_TARJETA.redes);

	async function agregarEnlace(event: SubmitEvent) {
		event.preventDefault();
		const url = websiteUrl(enlace.trim());
		const red = detectarRedSocial(url);
		if (!red) {
			rapido.errores = {
				url: 'No reconocemos esa red. Usa «Agregar red» para elegirla tú.'
			};
			return;
		}
		if (editor.tarjeta.redes.some((social) => social.url === url)) {
			rapido.errores = { url: 'Ese enlace ya está en tu lista.' };
			return;
		}
		// En los de agenda el enlace no lleva un usuario que mostrar
		const username = REDES_AGENDA.includes(red) ? '' : (usuarioDesdeUrl(url) ?? '');
		const agregada = await rapido.enviar(
			tarjetaSocialSchema,
			{ red, url, username },
			async (validos) => {
				await servicio.crear(validos as TarjetaSocialInput);
				alert('success', `Enlace de ${RED_SOCIAL_LABEL[red]} agregado`);
			}
		);
		if (agregada) enlace = '';
	}
</script>

<EditorPanel
	titulo="Redes"
	descripcion="Tus perfiles y tus enlaces para agendar. Calendly y Doctoralia activan el botón «Agendar cita»."
>
	<TituloSeccion clave="redes" />
	<form onsubmit={agregarEnlace} novalidate class="mt-6">
		<div class="flex items-end gap-2">
			<Input
				label="Pega el enlace de tu perfil"
				inputmode="url"
				icon={LinkIcon}
				placeholder="instagram.com/tu.usuario"
				autocomplete="off"
				disabled={lleno}
				bind:value={enlace}
				oninput={() => rapido.limpiar()}
				class="min-w-0 flex-1"
			/>
			<Button type="submit" loading={rapido.enviando} disabled={lleno || !enlace.trim()}>
				Agregar enlace
			</Button>
		</div>
		{#if rapido.errores.url || rapido.error}
			<p class="mt-1.5 text-xs font-medium text-light-error dark:text-dark-error" role="alert">
				{rapido.errores.url ?? rapido.error}
			</p>
		{/if}
	</form>
	<div class="mt-5">
		<PanelLista
			items={ordenar(editor.tarjeta.redes)}
			{servicio}
			nombre={(s) => RED_SOCIAL_LABEL[s.red]}
			singular="red"
			plural="redes"
			agregarLabel="Agregar red"
			femenino
			vacio={{
				titulo: 'Sin redes',
				descripcion: 'Pega el enlace de tu Instagram, LinkedIn o TikTok.',
				icono: ShareIcon
			}}
		>
			{#snippet fila(social: TarjetaSocial)}
				{@const Icono = ICONOS_RED[social.red]}
				<div class="flex items-center gap-3">
					<Icono class="size-5 shrink-0 text-light-two_d dark:text-dark-two_d" />
					<div class="min-w-0">
						<p class="truncate font-medium">{RED_SOCIAL_LABEL[social.red]}</p>
						<p class="truncate text-xs text-light-two_d dark:text-dark-two_d">
							{social.username ? `@${social.username}` : urlSinProtocolo(social.url)}
						</p>
					</div>
				</div>
			{/snippet}
			{#snippet formulario({
				inicial,
				id,
				guardar
			}: {
				inicial: TarjetaSocial | null;
				id: string;
				guardar: (datos: TarjetaSocialInput) => Promise<void>;
			})}
				<RedForm {inicial} {id} {guardar} />
			{/snippet}
		</PanelLista>
	</div>
</EditorPanel>
