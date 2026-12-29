<!--
	Crear una tarjeta con lo mínimo: el user, la suya (si su cuenta la creó un admin y no tiene);
	un admin, la de una cuenta. Nace en borrador con el tema que sugiere su rubro.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { AlertBox, Button } from '#lib/components/ui/index.ts';
	import type { TarjetaDetalle, UsuarioDetalle } from '#lib/interfaces/index.ts';
	import { tarjetaService } from '#lib/services/index.ts';
	import { aplicarTipografiaDeRubro, temaDeRubro } from '#lib/utils/temaInicial.ts';
	import { tarjetaCreateSchema, tarjetaMinimaSchema } from '#lib/zod/tarjeta.schema.ts';
	import CamposTarjeta from './camposTarjeta.svelte';
	import { EstadoFormulario } from './estadoFormulario.svelte.ts';

	interface Props {
		/** user: crea la suya; admin: la de una cuenta */
		modo: 'user' | 'admin';
		/** La cuenta que recibe la tarjeta (modo admin) */
		cuenta?: Pick<UsuarioDetalle, 'id' | 'email'>;
		onCreada: (tarjeta: TarjetaDetalle) => void | Promise<void>;
	}

	let { modo, cuenta, onCreada }: Props = $props();

	let prefijo = $state('');
	let nombres = $state('');
	let apellidos = $state('');
	let cargo = $state('');
	let rubro = $state('');
	let slug = $state('');
	const estado = new EstadoFormulario();

	/** La tarjeta que ya tiene la cuenta (cada cuenta tiene una sola) */
	let existente = $state<{ id: string; slug: string } | null>(null);
	$effect(() => {
		const id = cuenta?.id;
		existente = null;
		if (modo !== 'admin' || !id) return;
		let vigente = true;
		tarjetaService
			.listar({ user_id: id, per_page: 1 })
			.then(({ data }) => {
				if (vigente && data[0]) existente = { id: data[0].id, slug: data[0].slug };
			})
			.catch(() => {
				// Si no se puede revisar, el backend responde 409 al crear
			});
		return () => {
			vigente = false;
		};
	});

	async function crear(datos: Parameters<typeof tarjetaService.crear>[0]) {
		const tarjeta = await tarjetaService.crear(datos);
		await aplicarTipografiaDeRubro(tarjeta.id, tarjeta.rubro);
		await onCreada(tarjeta);
	}

	function enviar(event: SubmitEvent) {
		event.preventDefault();
		const datos = {
			prefijo,
			nombres,
			apellidos,
			cargo,
			rubro,
			slug,
			theme: temaDeRubro(rubro)
		};
		if (modo === 'admin') {
			estado.enviar(tarjetaCreateSchema, { ...datos, user_id: cuenta?.id }, crear);
		} else {
			estado.enviar(tarjetaMinimaSchema, datos, crear);
		}
	}
</script>

<form onsubmit={enviar} novalidate class="space-y-6">
	{#if estado.error}<AlertBox variant="error">{estado.error}</AlertBox>{/if}
	{#if modo === 'admin'}
		<p class="text-sm text-light-two_d dark:text-dark-two_d">
			Para la cuenta <strong class="font-semibold">{cuenta?.email}</strong>
		</p>
		{#if estado.errores.user_id}<AlertBox variant="error">{estado.errores.user_id}</AlertBox>{/if}
		{#if existente}
			<AlertBox variant="info" title="Esta cuenta ya tiene su tarjeta">
				Está en /{existente.slug}.
				{#snippet accion()}
					<Button
						variant="secondary"
						size="sm"
						href={resolve('/panel/tarjetas/[id]', { id: existente!.id })}
					>
						Abrir el editor
					</Button>
				{/snippet}
			</AlertBox>
		{/if}
	{/if}
	<CamposTarjeta
		bind:prefijo
		bind:nombres
		bind:apellidos
		bind:cargo
		bind:rubro
		bind:slug
		errores={estado.errores}
	/>
	<div class="flex justify-end">
		<Button
			type="submit"
			variant="accent"
			size="lg"
			loading={estado.enviando}
			disabled={!!existente}
		>
			Crear tarjeta
		</Button>
	</div>
</form>
