<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { CrearTarjetaForm } from '#lib/components/features/editor/index.ts';
	import AltaCuentaForm from '#lib/components/features/usuarios/altaCuentaForm.svelte';
	import { MainLayout } from '#lib/components/layout/index.ts';
	import { FormularioSkeleton } from '#lib/components/skeletons/index.ts';
	import { AlertBox, PageHeader } from '#lib/components/ui/index.ts';
	import { errorService } from '#lib/services/index.ts';
	import { alert } from '#lib/utils/alert.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<MainLayout title="Nueva tarjeta | Panel ME" noIndex>
	<div class="max-w-3xl">
		<PageHeader
			title="Nueva tarjeta"
			description={data.cuenta
				? 'Nace en borrador con el tema que sugiere su rubro.'
				: 'Crea el acceso de la persona y su tarjeta en el mismo paso.'}
			volver={{ href: resolve('/panel/tarjetas'), label: 'Tarjetas' }}
		/>
		<div class="mt-8">
			{#if data.cuenta}
				{#await data.cuenta}
					<FormularioSkeleton campos={5} />
				{:then cuenta}
					<CrearTarjetaForm
						modo="admin"
						{cuenta}
						onCreada={(tarjeta) => {
							alert('success', 'Tarjeta creada');
							goto(resolve('/panel/tarjetas/[id]', { id: tarjeta.id }), { replace: true });
						}}
					/>
				{:catch error}
					<AlertBox variant="error">{errorService.getMessage(error)}</AlertBox>
				{/await}
			{:else}
				<AltaCuentaForm soloConTarjeta />
			{/if}
		</div>
	</div>
</MainLayout>
