<script lang="ts">
	import { resolve } from '$app/paths';
	import AltaCuentaForm from '#lib/components/features/usuarios/altaCuentaForm.svelte';
	import { MainLayout } from '#lib/components/layout/index.ts';
	import { PageHeader } from '#lib/components/ui/index.ts';
</script>

<MainLayout title="Nueva cuenta | Panel ME" noIndex>
	<div class="max-w-3xl">
		<PageHeader
			title="Nueva cuenta"
			description="Crea el acceso al panel y, si es para una persona con tarjeta, su tarjeta en el mismo paso."
			volver={{ href: resolve('/panel/usuarios'), label: 'Usuarios' }}
		/>
		<div class="mt-8">
			<AltaCuentaForm />
		</div>
	</div>
</MainLayout>
