<!--
	Editor de una tarjeta: barra lateral con las partes y secciones, el formulario de la parte abierta
	y el espejo (la tarjeta tal como la verá el cliente). Lo usan el user (su tarjeta) y los admins.
	La parte abierta va en `?seccion=` para poder compartirla y volver con el botón atrás.
	Es un contenedor: con espacio muestra las tres columnas; en el celular, una barra fija arriba abre
	la barra lateral como cajón y el espejo como hoja, y el formulario ocupa toda la pantalla.

	El user no tiene cabecera: su nombre y su enlace ya están en Perfil. Su estado, el botón de
	publicar (solo con Free: explica que hace falta Pro) y su plan viven en la barra lateral. El estado
	es también donde publica o pasa a borrador (`MenuPublicacion`), así Compartir queda para compartir.
	Los admins conservan la cabecera con la cuenta dueña, sus acciones y los avisos de publicación.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount, untrack } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { ResolvedPathname } from '$app/types';
	import EnlacePublico from '../panel/enlacePublico.svelte';
	import EstadoPublicacion from '../panel/estadoPublicacion.svelte';
	import { AvisoPublicacion, EstadoPlan, ResumenPlan } from '../planes/index.ts';
	import { AlertBox, Avatar, Button, Drawer } from '#lib/components/ui/index.ts';
	import { diasParaVencer, esPlanFree, vencePronto } from '#lib/config/planes.config.ts';
	import {
		SECCIONES_ORDEN_POR_DEFECTO,
		SECCIONES_TARJETA
	} from '#lib/config/seccionesTarjeta.config.ts';
	import { ChevronDownIcon, DeviceMobileIcon, Menu2Icon } from '#lib/icons/outline/index.ts';
	import type { TarjetaCompleta, UsuarioDetalle } from '#lib/interfaces/index.ts';
	import { errorService } from '#lib/services/index.ts';
	import { alert } from '#lib/utils/alert.ts';
	import { cn } from '#lib/utils/cn.ts';
	import { formatVencimiento, textoDiasRestantes } from '#lib/utils/plan.ts';
	import { rutaConQuery } from '#lib/utils/resolveRoute.ts';
	import { nombreCompleto } from '#lib/utils/tarjeta.ts';
	import BotonPublicarFree from './botonPublicarFree.svelte';
	import {
		EditorTarjeta,
		PANELES_TARJETA,
		setEditor,
		type PanelEditor,
		type TarjetaYCuenta
	} from './estadoEditor.svelte.ts';
	import EspejoTelefono from './espejoTelefono.svelte';
	import MenuPublicacion from './menuPublicacion.svelte';
	import ProgresoTarjeta from './progresoTarjeta.svelte';
	import AcercaPane from './panes/acercaPane.svelte';
	import AparienciaPane from './panes/aparienciaPane.svelte';
	import CompartirPane from './panes/compartirPane.svelte';
	import ContactoPane from './panes/contactoPane.svelte';
	import FormacionPanes from './panes/formacionPanes.svelte';
	import PerfilPane from './panes/perfilPane.svelte';
	import RedesPane from './panes/redesPane.svelte';
	import SeoPane from './panes/seoPane.svelte';
	import UbicacionPane from './panes/ubicacionPane.svelte';
	import VitrinaPane from './panes/vitrinaPane.svelte';
	import SeccionesNav from './seccionesNav.svelte';
	import VistaPreviaMovil from './vistaPreviaMovil.svelte';

	interface Props {
		tarjeta: TarjetaCompleta;
		/** El dueño de la tarjeta: su plan, su email verificado y si está activo deciden si se publica */
		cuenta: UsuarioDetalle;
		modo: 'user' | 'admin';
		/** URL de la página (resuelta): los paneles se abren con `?seccion=` */
		base: ResolvedPathname;
		/** Cada vez que se guarda algo (el user sincroniza su sesión) */
		onActualizada?: (tarjeta: TarjetaCompleta) => void;
		/**
		 * Pide al servidor la tarjeta y su dueño. Lo que recibe el editor puede estar viejo (se cargó
		 * al entrar, o se guardó desde otra pestaña u otro dispositivo): se vuelve a pedir al abrirlo
		 * y al volver a la pestaña.
		 */
		recargar?: () => Promise<TarjetaYCuenta>;
		/** Bajo el nombre (p. ej. la cuenta dueña, para los admins) */
		encabezado?: Snippet;
		/** Junto a "Publicar" (p. ej. eliminar, para el superadmin) */
		acciones?: Snippet;
		class?: string;
	}

	let {
		tarjeta,
		cuenta,
		modo,
		base,
		onActualizada,
		recargar,
		encabezado,
		acciones,
		class: className
	}: Props = $props();

	const editor = setEditor(
		new EditorTarjeta(
			untrack(() => tarjeta),
			untrack(() => cuenta),
			untrack(() => modo),
			(actual) => onActualizada?.(actual),
			untrack(() => recargar)
		)
	);

	// Si falla (sin red, por ejemplo) se sigue con lo que hay; el próximo regreso lo reintenta
	const traerFresco = (espera?: number) => editor.recargar(espera).catch(() => {});

	onMount(() => {
		traerFresco(0);
		const alVolver = () => {
			if (document.visibilityState === 'visible') traerFresco();
		};
		const alEnfocar = () => traerFresco();
		document.addEventListener('visibilitychange', alVolver);
		window.addEventListener('focus', alEnfocar);
		return () => {
			document.removeEventListener('visibilitychange', alVolver);
			window.removeEventListener('focus', alEnfocar);
		};
	});

	const PANELES = new Set<string>([...PANELES_TARJETA, ...SECCIONES_ORDEN_POR_DEFECTO]);
	const parametro = $derived(page.url.searchParams.get('seccion'));
	const activo = $derived<PanelEditor>(
		parametro && PANELES.has(parametro) ? (parametro as PanelEditor) : 'perfil'
	);

	// La base ya viene resuelta: sumarle la sección sigue siendo una ruta resuelta de la app
	const enlace = (panel: PanelEditor) => `${base}?seccion=${panel}` as ResolvedPathname;

	const ETIQUETAS_PANEL: Record<(typeof PANELES_TARJETA)[number], string> = {
		perfil: 'Perfil',
		apariencia: 'Apariencia',
		compartir: 'Compartir',
		seo: 'SEO y GEO'
	};
	const etiquetaActiva = $derived(
		activo in ETIQUETAS_PANEL
			? ETIQUETAS_PANEL[activo as keyof typeof ETIQUETAS_PANEL]
			: SECCIONES_TARJETA[activo as keyof typeof SECCIONES_TARJETA].etiqueta
	);

	let publicando = $state(false);
	let verEspejo = $state(false);
	let verIndice = $state(false);

	// Elegir una parte en el cajón la abre y lo cierra
	afterNavigate(() => (verIndice = false));

	/**
	 * Con Free el user ve "Publicar" (que explica que hace falta Pro); con un plan pago no hay botón
	 * aquí: publica o pasa a borrador desde el menú de su estado (y, en borrador, desde Compartir).
	 */
	const ofrecerPro = $derived(
		modo === 'user' && esPlanFree(editor.cuenta) && !editor.tarjeta.is_public
	);
	/**
	 * Trazado de cada carcasa. El user ocupa toda la página (su página no tiene padding): la barra
	 * lateral va pegada al borde izquierdo, de alto completo bajo la barra superior del panel (h-16),
	 * y cada columna pone su propio margen. El admin vive dentro del contenido de su carcasa (que ya
	 * tiene padding) bajo su barra superior (h-14, que desde lg no existe: ahí manda su menú lateral).
	 */
	const trazado = $derived(
		modo === 'user'
			? {
					barra: 'top-16 px-4 sm:px-6',
					rejilla:
						'@3xl:grid-cols-[15rem_minmax(0,1fr)] @5xl:grid-cols-[15rem_minmax(0,1fr)_20.5rem] @6xl:grid-cols-[17rem_minmax(0,1fr)_24rem]',
					lateral: '@3xl:top-16 @3xl:h-[calc(100dvh-4rem)] px-3 py-6',
					contenido: 'px-4 pt-6 pb-10 sm:px-6 @3xl:px-8 @3xl:pt-8 @6xl:px-12',
					espejo: 'pt-8 pr-6 pb-10 @6xl:pr-8'
				}
			: {
					barra: 'top-14 mt-6 lg:top-0',
					rejilla:
						'mt-6 gap-8 @3xl:mt-8 @3xl:grid-cols-[15rem_minmax(0,1fr)] @3xl:gap-10 @5xl:grid-cols-[15rem_minmax(0,1fr)_19rem] @6xl:grid-cols-[16rem_minmax(0,1fr)_22rem]',
					lateral:
						'pr-5 @3xl:top-18 @3xl:max-h-[calc(100dvh-5.5rem)] lg:@3xl:top-6 lg:@3xl:max-h-[calc(100dvh-3rem)]',
					contenido: '',
					espejo: ''
				}
	);

	const alternarPublicacion = () => cambiarPublicacion(!editor.tarjeta.is_public);

	async function cambiarPublicacion(publicar: boolean) {
		publicando = true;
		try {
			if (publicar) await editor.publicar();
			else await editor.despublicar();
			alert('success', publicar ? 'Tarjeta publicada' : 'La tarjeta pasó a borrador');
		} catch (causa) {
			// Un 409 trae el motivo (plan vencido, email sin verificar…) en el mensaje
			alert('error', errorService.getMessage(causa));
		} finally {
			publicando = false;
		}
	}

	// Plan del dueño: lo que vence pronto se avisa antes de que la tarjeta deje de verse
	const avisarVencimiento = $derived(vencePronto(editor.cuenta));
	const diasRestantes = $derived(diasParaVencer(editor.cuenta));
	const registrarPago = $derived(
		rutaConQuery(resolve('/panel/pagos/nuevo'), { usuario: editor.cuenta.id })
	);

	// Cambiar de panel o de página con cambios sin guardar pide confirmación
	beforeNavigate((navegacion) => {
		if (!editor.sinGuardar) return;
		if (navegacion.willUnload) {
			navegacion.cancel();
			return;
		}
		if (!confirm('Tienes cambios sin guardar. ¿Salir sin guardarlos?')) navegacion.cancel();
	});
</script>

<!--
	Publicar o pasar a borrador de verdad: en la cabecera del admin y, en borrador, en Compartir (el
	user además lo hace desde su estado). Si algo impide publicar, el aviso (bajo la cabecera o en
	Compartir) dice qué y cómo resolverlo.
-->
{#snippet botonPublicar(size: 'sm' | 'md' = 'md')}
	{#if editor.tarjeta.is_public}
		<Button variant="secondary" {size} loading={publicando} onclick={alternarPublicacion}>
			Pasar a borrador
		</Button>
	{:else}
		<Button
			variant="accent"
			{size}
			loading={publicando}
			disabled={editor.bloqueo !== null}
			onclick={alternarPublicacion}
		>
			Publicar tarjeta
		</Button>
	{/if}
{/snippet}

<!-- Estado y publicar del user. `lateral`: en la barra lateral (con espacio, el estado se ve siempre) -->
{#snippet estadoUser(lateral: boolean)}
	{#if ofrecerPro}
		{#if lateral}<EstadoPublicacion publicada={false} />{/if}
		<BotonPublicarFree slug={editor.tarjeta.slug} fullWidth={lateral} />
	{:else}
		<MenuPublicacion
			publicada={editor.tarjeta.is_public}
			puedePublicar={editor.bloqueo === null}
			slug={editor.tarjeta.slug}
			{publicando}
			align={lateral ? 'start' : 'end'}
			onPublicar={() => cambiarPublicacion(true)}
			onDespublicar={() => cambiarPublicacion(false)}
		/>
	{/if}
{/snippet}

{#snippet indice()}
	{#if modo === 'user'}<ProgresoTarjeta {enlace} class="mb-5 shrink-0" />{/if}
	<SeccionesNav {activo} {enlace} />
{/snippet}

<div class={cn('@container', className)}>
	{#if modo === 'admin'}
		<header
			class="flex flex-wrap items-center gap-x-5 gap-y-4 border-b border-light-four/40 pb-6 dark:border-dark-one_d"
		>
			<Avatar src={editor.tarjeta.profile_url} nombre={nombreCompleto(editor.tarjeta)} size="lg" />
			<!-- `basis-60`: en el celular las acciones bajan a su propia fila en vez de apretar el nombre -->
			<div class="min-w-0 grow basis-60">
				<h1
					class="font-display text-[1.375rem] leading-tight font-semibold tracking-[-0.01em] text-balance sm:text-[1.625rem]"
				>
					{nombreCompleto(editor.tarjeta)}
				</h1>
				<EnlacePublico
					slug={editor.tarjeta.slug}
					publicada={editor.tarjeta.is_public}
					class="mt-1.5 -ml-1.5"
				/>
				<p class="mt-1 flex flex-wrap items-center gap-x-2 text-sm">
					<EstadoPlan cuenta={editor.cuenta} />
					<a
						href={registrarPago}
						class="rounded font-semibold underline decoration-light-four underline-offset-4 hover:decoration-light-two focus-visible:outline-2 focus-visible:outline-light-three dark:decoration-dark-four dark:hover:decoration-dark-two dark:focus-visible:outline-dark-three"
					>
						Registrar pago
					</a>
				</p>
				{#if encabezado}{@render encabezado()}{/if}
			</div>
			<div class="flex flex-wrap gap-2">
				{#if acciones}{@render acciones()}{/if}
				{@render botonPublicar()}
			</div>
		</header>

		{#if !editor.tarjeta.is_public && editor.bloqueo}
			<AvisoPublicacion
				bloqueo={editor.bloqueo}
				{modo}
				cuenta={editor.cuenta}
				slug={editor.tarjeta.slug}
				class="mt-6"
			/>
		{:else if avisarVencimiento && diasRestantes !== null}
			<AlertBox
				variant="warning"
				title="El plan {editor.cuenta.plan.nombre} de esta cuenta vence {textoDiasRestantes(
					diasRestantes
				)}"
				class="mt-6"
			>
				El {formatVencimiento(editor.cuenta.plan_vence_at)} la tarjeta vuelve a borrador y deja de verse
				hasta que se renueve.
				{#snippet accion()}
					<Button variant="secondary" size="sm" href={registrarPago}>Registrar pago</Button>
				{/snippet}
			</AlertBox>
		{/if}
	{:else}
		<!-- El nombre ya se ve en Perfil y en el espejo: aquí solo titula la página -->
		<h1 class="sr-only">{nombreCompleto(editor.tarjeta)}</h1>
	{/if}

	<!--
		Celular: barra fija con la parte abierta (abre el índice), el estado o publicar y la vista
		previa.
	-->
	<div
		class={[
			'sticky z-20 flex items-center gap-2 border-b border-light-four/40 bg-light-one/95 py-2 backdrop-blur @3xl:hidden dark:border-dark-one_d dark:bg-dark-one/95',
			trazado.barra
		]}
	>
		<button
			type="button"
			aria-haspopup="dialog"
			aria-expanded={verIndice}
			onclick={() => (verIndice = true)}
			class="-ml-2 inline-flex h-10 min-w-0 items-center gap-2 rounded-xl px-2 text-[0.9375rem] font-semibold transition-colors hover:bg-light-one_d focus-visible:outline-2 focus-visible:outline-light-three active:bg-light-one_d dark:hover:bg-dark-one_d dark:focus-visible:outline-dark-three dark:active:bg-dark-one_d"
		>
			<Menu2Icon class="size-5 shrink-0" />
			<span class="truncate">{etiquetaActiva}</span>
			<ChevronDownIcon class="size-4 shrink-0 text-light-two_d dark:text-dark-two_d" />
			<span class="sr-only">: ver las partes de la tarjeta</span>
		</button>
		<div class="ml-auto flex shrink-0 items-center gap-1.5">
			{#if modo === 'user'}{@render estadoUser(false)}{/if}
			<Button
				variant="ghost"
				size="sm"
				aria-label={modo === 'user' ? 'Ver mi tarjeta' : 'Ver la tarjeta'}
				title="Vista previa"
				onclick={() => (verEspejo = true)}
				class="@5xl:hidden"
			>
				{#snippet leftIcon()}<DeviceMobileIcon class="size-5" />{/snippet}
			</Button>
		</div>
	</div>

	<div class={['grid', trazado.rejilla]}>
		<!-- Con espacio: la barra lateral, fija mientras se desplaza el formulario -->
		<aside
			aria-label="Partes de la tarjeta"
			class={[
				'hidden flex-col self-start overflow-y-auto overscroll-contain border-r border-light-four/40 @3xl:sticky @3xl:flex dark:border-dark-one_d',
				trazado.lateral
			]}
		>
			{#if modo === 'user'}
				<div
					class="mb-5 flex shrink-0 flex-col items-start gap-3 border-b border-light-four/40 pb-5 dark:border-dark-one_d"
				>
					{@render estadoUser(true)}
				</div>
			{/if}
			{@render indice()}
			{#if modo === 'user'}
				<ResumenPlan cuenta={editor.cuenta} slug={editor.tarjeta.slug} class="mt-7 mb-1 shrink-0" />
			{/if}
		</aside>

		<div class={['min-w-0', trazado.contenido]}>
			<!-- En pantallas anchas el formulario no se estira: queda centrado entre sus vecinos -->
			<div class="mx-auto max-w-[60rem]">
				{#key activo}
					{#if activo === 'perfil'}
						<PerfilPane />
					{:else if activo === 'apariencia'}
						<AparienciaPane />
					{:else if activo === 'compartir'}
						<CompartirPane publicar={botonPublicar} />
					{:else if activo === 'seo'}
						<SeoPane />
					{:else if activo === 'acerca'}
						<AcercaPane />
					{:else if activo === 'contacto'}
						<ContactoPane />
					{:else if activo === 'vitrina'}
						<VitrinaPane />
					{:else if activo === 'ubicacion'}
						<UbicacionPane />
					{:else if activo === 'redes'}
						<RedesPane />
					{:else}
						<FormacionPanes tipo={activo} />
					{/if}
				{/key}
			</div>
		</div>

		<div class={['hidden @5xl:block', trazado.espejo]}>
			<div class="sticky top-24 h-[calc(100dvh-8rem)] max-h-[56rem] min-h-[34rem]">
				<EspejoTelefono
					tarjeta={editor.vistaPrevia}
					sinGuardar={editor.sinGuardar}
					class="h-full"
				/>
			</div>
		</div>
	</div>

	<!-- Celular: la barra lateral como cajón -->
	<Drawer
		open={verIndice}
		title={modo === 'user' ? 'Editar mi tarjeta' : 'Editar la tarjeta'}
		onClose={() => (verIndice = false)}
	>
		{@render indice()}
		{#snippet footer()}
			{#if modo === 'user'}<ResumenPlan cuenta={editor.cuenta} slug={editor.tarjeta.slug} />{/if}
		{/snippet}
	</Drawer>

	<!-- Sin espacio para el espejo: la vista previa ocupa toda la pantalla -->
	<VistaPreviaMovil
		open={verEspejo}
		onClose={() => (verEspejo = false)}
		tarjeta={editor.vistaPrevia}
		sinGuardar={editor.sinGuardar}
	/>
</div>
