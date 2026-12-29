<script lang="ts">
	import { tick } from 'svelte';
	import { scale } from 'svelte/transition';
	import { CheckIcon } from '#lib/icons/outline/index.ts';
	import type { DropdownItem, DropdownOption } from '#lib/interfaces/index.ts';
	import { clickOutside, portal } from '#lib/utils/index.ts';

	interface Props {
		options: DropdownItem[];
		width: number;
		class?: string;
		isOpen: boolean;
		triggerElement?: HTMLElement;
		/** Nombre accesible del menú */
		label?: string;
		/** Borde del botón con el que se alinea el menú: `end` (derecho) o `start` (izquierdo) */
		align?: 'start' | 'end';
		/** Una línea arriba de las opciones que explica el contexto (no es una opción) */
		descripcion?: string;
	}

	let {
		options,
		width,
		class: className = '',
		isOpen = $bindable(),
		triggerElement,
		label = 'Opciones',
		align = 'end',
		descripcion
	}: Props = $props();

	const idDescripcion = $props.id();

	let menu = $state<HTMLElement>();

	const ITEMS = '[role^="menuitem"]:not(:disabled)';

	function close(devolverFoco = true): void {
		isOpen = false;
		if (devolverFoco) triggerElement?.focus();
	}

	function handleSelect(option: DropdownOption) {
		if (option.disabled) return;
		close(false);
		option.action?.();
	}

	// Se posiciona bajo el botón que lo abre (fixed: se mide desde el viewport) y enfoca el primer item
	$effect(() => {
		if (!isOpen || !triggerElement || !menu) return;
		const rect = triggerElement.getBoundingClientRect();
		menu.style.position = 'fixed';
		menu.style.top = `${rect.bottom + 6}px`;
		if (align === 'start') {
			// Sin salirse por la derecha cuando el botón está cerca del borde
			menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`;
			menu.style.right = '';
		} else {
			menu.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
			menu.style.left = '';
		}
		menu.style.zIndex = '60';
		tick().then(() => menu?.querySelector<HTMLElement>(ITEMS)?.focus());
	});

	// Patrón menu: flechas recorren los items (las laterales también, dentro de una fila de
	// segmentos), Escape y Tab cierran
	function handleKeydown(event: KeyboardEvent) {
		const habilitados = [...(menu?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];
		const enfocado = document.activeElement as HTMLElement;
		const actual = habilitados.indexOf(enfocado);
		const lateral =
			(event.key === 'ArrowRight' || event.key === 'ArrowLeft') &&
			!!enfocado?.closest('[data-segmentos]');
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || lateral) {
			event.preventDefault();
			const paso = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
			habilitados[(actual + paso + habilitados.length) % habilitados.length]?.focus();
		} else if (event.key === 'Home' || event.key === 'End') {
			event.preventDefault();
			habilitados[event.key === 'Home' ? 0 : habilitados.length - 1]?.focus();
		} else if (event.key === 'Escape') {
			event.preventDefault();
			close();
		} else if (event.key === 'Tab') {
			close(false);
		}
	}
</script>

{#if isOpen}
	<div
		use:portal
		use:clickOutside={{ callback: () => close(false), exclude: triggerElement }}
		bind:this={menu}
		class="overflow-hidden rounded-2xl border border-light-four/40 bg-light-one p-1 shadow-xl dark:border-dark-one_d dark:bg-dark-one {className}"
		style="width: {width}px;"
		role="menu"
		aria-label={label}
		aria-describedby={descripcion ? idDescripcion : undefined}
		tabindex="-1"
		onkeydown={handleKeydown}
		transition:scale={{ duration: 120, start: 0.96, opacity: 0 }}
	>
		{#if descripcion}
			<!-- Se lee una vez por `aria-describedby`; oculta como hijo, un menú solo lleva opciones -->
			<p
				id={idDescripcion}
				aria-hidden="true"
				class="mb-1 border-b border-light-four/40 px-3 pt-2 pb-2.5 text-[0.8125rem] leading-snug text-light-two_d dark:border-dark-one_d dark:text-dark-two_d"
			>
				{descripcion}
			</p>
		{/if}
		{#each options as option, i (option.id || i)}
			{#if option.divider && i > 0}
				<div
					class="my-1 border-t border-light-four/40 dark:border-dark-one_d"
					role="separator"
				></div>
			{/if}
			{#if 'tipo' in option}
				<div
					role="group"
					aria-label={option.label}
					data-segmentos
					class="flex items-center justify-between gap-3 py-1.5 pr-1.5 pl-3"
				>
					<span aria-hidden="true" class="text-sm font-medium text-light-two dark:text-dark-two">
						{option.label}
					</span>
					<div
						class="inline-flex items-center gap-0.5 rounded-full bg-light-one_d p-0.5 dark:bg-dark-one_d"
					>
						{#each option.opciones as opcion (opcion.valor)}
							{@const elegida = option.valor === opcion.valor}
							<button
								type="button"
								role="menuitemradio"
								aria-checked={elegida}
								aria-label={opcion.label}
								title={opcion.label}
								tabindex="-1"
								onclick={() => option.alElegir(opcion.valor)}
								class={[
									'grid size-7 place-items-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-light-three dark:focus-visible:ring-dark-three',
									elegida
										? 'bg-light-one text-light-two shadow-sm dark:bg-dark-one dark:text-dark-two'
										: 'text-light-two_d hover:text-light-two dark:text-dark-two_d dark:hover:text-dark-two'
								]}
							>
								<opcion.icon class="size-4" />
							</button>
						{/each}
					</div>
				</div>
			{:else}
				<button
					type="button"
					role={option.checked === undefined ? 'menuitem' : 'menuitemradio'}
					aria-checked={option.checked}
					tabindex="-1"
					disabled={option.disabled}
					onclick={() => handleSelect(option)}
					class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-light-two transition-colors outline-none hover:bg-light-one_d focus-visible:bg-light-one_d disabled:cursor-not-allowed disabled:opacity-50 dark:text-dark-two dark:hover:bg-dark-one_d dark:focus-visible:bg-dark-one_d"
				>
					{#if option.icon}
						<option.icon class="size-4.5 shrink-0 text-light-two_d dark:text-dark-two_d" />
					{/if}
					<span class="flex-1">{option.label}</span>
					{#if option.checked}
						<CheckIcon class="size-4 shrink-0 text-light-three dark:text-dark-three" />
					{/if}
				</button>
			{/if}
		{/each}
	</div>
{/if}
