<script lang="ts">
	import { untrack } from 'svelte';
	import { AlertBox, Input, TextArea } from '#lib/components/ui/index.ts';
	import { schemaDeRubro } from '#lib/config/rubros.config.ts';
	import { alert } from '#lib/utils/alert.ts';
	import { rebasar, soloCambios } from '#lib/utils/cambios.ts';
	import { construirJsonLd } from '#lib/utils/jsonLdTarjeta.ts';
	import { descripcionSeoTarjeta, tituloSeoTarjeta } from '#lib/utils/seoTarjeta.ts';
	import { urlPublicaTarjeta } from '#lib/utils/urlPublica.ts';
	import { tarjetaSeoSchema } from '#lib/zod/tarjetaTheme.schema.ts';
	import CampoImagen from '../campoImagen.svelte';
	import EditorPanel from '../editorPanel.svelte';
	import { getEditor } from '../estadoEditor.svelte.ts';
	import { EstadoFormulario } from '../estadoFormulario.svelte.ts';
	import VistaSerp from '../vistaSerp.svelte';

	const editor = getEditor();

	/** El formulario tal como está guardado */
	const desdeTarjeta = () => ({
		metaTitle: editor.tarjeta.seo.meta_title ?? '',
		metaDescription: editor.tarjeta.seo.meta_description ?? '',
		ogImage: editor.tarjeta.seo.og_image_url
	});

	let campos = $state(untrack(desdeTarjeta));
	/** Lo guardado cuando se cargó el formulario: lo distinto es lo que el usuario tocó */
	let base = untrack(desdeTarjeta);
	const estado = new EstadoFormulario();

	// Llegó la tarjeta del servidor (otra pestaña u otro dispositivo): lo no tocado toma lo nuevo
	$effect(() => {
		const fresco = desdeTarjeta();
		untrack(() => {
			campos = rebasar(campos, base, fresco);
			base = fresco;
		});
	});

	const seo = $derived({
		meta_title: campos.metaTitle.trim() || null,
		meta_description: campos.metaDescription.trim() || null,
		og_image_url: campos.ogImage,
		// Toda tarjeta publicada sale en los buscadores: no es una opción
		robots_index: true
	});
	const CAMPOS = ['meta_title', 'meta_description', 'og_image_url'] as const;
	const cambiado = $derived(CAMPOS.some((campo) => seo[campo] !== editor.tarjeta.seo[campo]));

	$effect(() => {
		editor.previsualizar(cambiado ? { seo: { ...editor.tarjeta.seo, ...seo } } : null, cambiado);
	});
	$effect(() => () => editor.previsualizar(null, false));

	// Lo que se genera cuando el campo queda vacío
	const generado = $derived({
		titulo: tituloSeoTarjeta({
			...editor.tarjeta,
			seo: { ...editor.tarjeta.seo, meta_title: null }
		}),
		descripcion: descripcionSeoTarjeta({
			...editor.tarjeta,
			seo: { ...editor.tarjeta.seo, meta_description: null }
		})
	});

	const url = $derived(urlPublicaTarjeta(editor.tarjeta.slug));
	const jsonLd = $derived(JSON.stringify(construirJsonLd(editor.vistaPrevia, url), null, 2));
	const geo = $derived.by(() => {
		// Lo que leen Google y las IAs: solo lo visible
		const t = editor.vistaPrevia;
		const [ubicacion] = t.ubicaciones;
		return [
			['Tipo de negocio', schemaDeRubro(t.rubro)],
			[
				'Dirección',
				ubicacion
					? `${ubicacion.direccion}${ubicacion.ciudad ? `, ${ubicacion.ciudad}` : ''}`
					: 'Agrega una ubicación'
			],
			[
				'Coordenadas',
				ubicacion && ubicacion.lat !== null
					? 'Sí'
					: 'Faltan: pega el enlace de Google Maps en tu ubicación'
			],
			['Horarios', ubicacion?.horarios.length ? 'Sí' : 'Sin horarios'],
			['Servicios en la vitrina', String(t.vitrina.items.length)],
			['Preguntas frecuentes', String(t.faqs.length)]
		];
	});

	function descartar() {
		campos = desdeTarjeta();
		estado.limpiar();
	}

	function enviar(event: SubmitEvent) {
		event.preventDefault();
		estado.enviar(tarjetaSeoSchema, seo, async (validos) => {
			// Solo viaja lo que cambió
			await editor.guardarSeo(soloCambios(validos, editor.tarjeta.seo));
			descartar();
			alert('success', 'SEO guardado');
		});
	}
</script>

<EditorPanel
	titulo="SEO y GEO"
	descripcion="Cómo aparece tu tarjeta en Google y qué datos leen las inteligencias artificiales para recomendarte."
	guardado={{
		formulario: 'form-seo',
		cambiado,
		enviando: estado.enviando,
		etiqueta: 'Guardar SEO',
		descartar
	}}
>
	<form id="form-seo" onsubmit={enviar} novalidate class="space-y-6">
		{#if estado.error}<AlertBox variant="error">{estado.error}</AlertBox>{/if}
		<VistaSerp
			titulo={seo.meta_title ?? generado.titulo}
			descripcion={seo.meta_description ?? generado.descripcion}
			slug={editor.tarjeta.slug}
		/>
		<Input
			label="Título para Google"
			placeholder={generado.titulo}
			hint="Vacío = lo armamos con tu nombre, cargo y ciudad."
			maxlength={70}
			contador
			bind:value={campos.metaTitle}
			error={estado.errores.meta_title}
		/>
		<TextArea
			label="Descripción para Google"
			placeholder={generado.descripcion}
			hint="Una o dos frases sobre lo que haces y dónde."
			rows={3}
			maxlength={160}
			contador
			bind:value={campos.metaDescription}
			error={estado.errores.meta_description}
		/>
		<CampoImagen
			id="og-imagen"
			label="Imagen al compartir"
			tipo="og"
			forma="enlace"
			hint="Aparece cuando envías tu enlace por WhatsApp o redes. Ideal 1200 × 630. Vacía = tu foto de perfil."
			bind:value={campos.ogImage}
		/>
	</form>

	<section
		aria-labelledby="geo-titulo"
		class="mt-10 border-t border-light-four/40 pt-8 dark:border-dark-one_d"
	>
		<h3 id="geo-titulo" class="font-display text-base font-semibold">Lo que leen las IAs</h3>
		<p class="mt-1 max-w-[60ch] text-sm text-light-two_d dark:text-dark-two_d">
			Se publica solo, con los datos de tu tarjeta. Completa lo que falta para que te recomienden en
			tu ciudad.
		</p>
		<dl
			class="mt-4 divide-y divide-light-four/40 rounded-2xl border border-light-four/40 text-sm dark:divide-dark-one_d dark:border-dark-one_d"
		>
			{#each geo as [termino, valor] (termino)}
				<div class="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:justify-between sm:gap-6">
					<dt class="text-light-two_d dark:text-dark-two_d">{termino}</dt>
					<dd class="font-medium sm:text-right">{valor}</dd>
				</div>
			{/each}
		</dl>
		<details class="mt-4">
			<summary
				class="cursor-pointer text-sm font-medium text-light-two_d hover:text-light-two dark:text-dark-two_d dark:hover:text-dark-two"
			>
				Ver los datos estructurados (JSON-LD)
			</summary>
			<pre
				class="mt-3 max-h-80 overflow-auto rounded-xl bg-light-one_d p-4 font-mono text-xs leading-relaxed dark:bg-dark-one_d">{jsonLd}</pre>
		</details>
	</section>
</EditorPanel>
