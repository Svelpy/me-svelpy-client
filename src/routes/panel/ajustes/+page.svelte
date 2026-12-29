<script lang="ts">
	import Mantenimiento from '#lib/components/features/ajustes/mantenimiento.svelte';
	import { MainLayout } from '#lib/components/layout/index.ts';
	import { PageHeader } from '#lib/components/ui/index.ts';
	import { Action, Module } from '#lib/config/permissions.config.ts';
	import { currentRole } from '#lib/stores/index.ts';
	import { can } from '#lib/utils/rbac.utils.ts';
</script>

<MainLayout title="Ajustes | Panel ME" noIndex>
	<PageHeader title="Ajustes" description="Tareas del sistema para cuando no pueden esperar." />

	<div class="mt-9">
		{#if can($currentRole, Module.MANTENIMIENTO, Action.UPDATE)}
			<Mantenimiento />
		{/if}
	</div>
</MainLayout>
