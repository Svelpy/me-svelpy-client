<script lang="ts">
	import { Combobox, type OpcionCombobox } from '#lib/components/ui/index.ts';
	import { RUBROS, RUBROS_DESTACADOS, type Rubro } from '#lib/config/rubros.config.ts';

	interface Props {
		value: string;
		error?: string;
		hint?: string;
		onseleccionar?: (rubro: string) => void;
		class?: string;
	}

	let { value = $bindable(), error, hint, onseleccionar, class: className }: Props = $props();

	const aOpcion = (rubro: Rubro): OpcionCombobox => ({
		valor: rubro.nombre,
		etiqueta: rubro.nombre,
		grupo: rubro.grupo
	});
	const opciones = RUBROS.map(aOpcion);
	// Sin escribir se ven unos pocos de cada grupo; al escribir se busca en todo el catálogo
	const opcionesIniciales = RUBROS_DESTACADOS.map(aOpcion);
</script>

<!-- Sugiere los rubros del catálogo pero acepta cualquier texto: el rubro es libre -->
<Combobox
	label="Rubro"
	required
	bind:value
	{opciones}
	{opcionesIniciales}
	pieInicial="Escribe para buscar entre los {RUBROS.length} rubros, o usa el tuyo."
	placeholder="Escribe para buscar: pediatría, inmobiliaria, barbería…"
	etiquetaLibre="Rubro propio"
	hint={hint ?? 'Elige uno de la lista o escribe el tuyo si no está.'}
	{error}
	onseleccionar={(valor) => onseleccionar?.(valor)}
	class={className}
/>
