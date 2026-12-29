<!--
	Semana de atención (un día sin franjas = cerrado). Lo habitual se carga una vez: se eligen los
	días y la hora. El ajuste día por día queda plegado para las excepciones.
-->
<script lang="ts">
	import { Button } from '#lib/components/ui/index.ts';
	import { DIA_SEMANA_LABEL, DIAS_SEMANA } from '#lib/constants/data.ts';
	import { PlusIcon, XIcon } from '#lib/icons/outline/index.ts';
	import type { DiaSemana, UbicacionHorarioInput } from '#lib/interfaces/index.ts';
	import { aMinutos, esHoraValida, resumenSemanal } from '#lib/utils/horarios.ts';
	import Desplegable from '../desplegable.svelte';

	interface Props {
		horarios: UbicacionHorarioInput[];
		/** Errores con la ruta de zod: `horarios.3.hora_fin` */
		errores: Record<string, string>;
	}

	let { horarios = $bindable(), errores }: Props = $props();

	// ── Un mismo horario para varios días ──
	let dias = $state<DiaSemana[]>([1, 2, 3, 4, 5]);
	let turnos = $state([{ desde: '09:00', hasta: '18:00' }]);
	let errorRapido = $state('');

	function alternarDia(dia: DiaSemana) {
		dias = dias.includes(dia) ? dias.filter((d) => d !== dia) : [...dias, dia];
	}

	function segundoTurno() {
		turnos = [
			{ desde: turnos[0].desde, hasta: '12:30' },
			{ desde: '15:00', hasta: '19:00' }
		];
	}

	/** Reemplaza las franjas de los días elegidos; los demás quedan como estaban */
	function aplicar() {
		const incompleto = turnos.some(
			(turno) =>
				!esHoraValida(turno.desde) ||
				!esHoraValida(turno.hasta) ||
				aMinutos(turno.hasta) <= aMinutos(turno.desde)
		);
		if (dias.length === 0) errorRapido = 'Elige al menos un día.';
		else if (incompleto) errorRapido = 'En cada turno, el cierre va después de la apertura.';
		else {
			errorRapido = '';
			horarios = [
				...horarios.filter((franja) => !dias.includes(franja.dia_semana)),
				...[...dias]
					.sort((a, b) => a - b)
					.flatMap((dia) =>
						turnos.map((turno) => ({
							dia_semana: dia,
							hora_inicio: turno.desde,
							hora_fin: turno.hasta
						}))
					)
			];
		}
	}

	// ── Día por día ──
	function agregar(dia: DiaSemana) {
		const delDia = horarios.filter((h) => h.dia_semana === dia);
		const ultima = delDia[delDia.length - 1];
		horarios = [
			...horarios,
			ultima
				? { dia_semana: dia, hora_inicio: ultima.hora_fin, hora_fin: '20:00' }
				: { dia_semana: dia, hora_inicio: '09:00', hora_fin: '18:00' }
		];
	}

	function quitar(indice: number) {
		horarios = horarios.filter((_, i) => i !== indice);
	}

	const errorDe = (indice: number) =>
		errores[`horarios.${indice}.hora_fin`] ?? errores[`horarios.${indice}.hora_inicio`];
	const hayErrores = $derived(Object.keys(errores).some((clave) => clave.startsWith('horarios')));
	const resumen = $derived(horarios.length > 0 ? resumenSemanal(horarios) : []);

	const claseHora =
		'h-9 w-[6.5rem] rounded-lg border border-light-four bg-light-one px-2 text-sm tabular-nums text-light-two focus:border-light-three focus:ring-2 focus:ring-light-three/15 dark:border-dark-four dark:bg-dark-one dark:text-dark-two dark:focus:border-dark-three';
	const enlaceTexto =
		'rounded text-xs font-semibold text-light-two_d underline decoration-light-four underline-offset-4 hover:text-light-two focus-visible:outline-2 focus-visible:outline-light-three dark:text-dark-two_d dark:decoration-dark-four dark:hover:text-dark-two';
</script>

<fieldset class="min-w-0 space-y-3">
	<legend class="text-sm font-medium text-light-two dark:text-dark-two">
		Horarios de atención
	</legend>

	{#if resumen.length > 0}
		<dl aria-label="Tu semana" class="space-y-0.5 text-sm">
			{#each resumen as grupo (grupo.dias)}
				<div class="flex justify-between gap-4">
					<dt class="text-light-two_d dark:text-dark-two_d">{grupo.dias}</dt>
					<dd class="text-right font-medium tabular-nums">{grupo.horas}</dd>
				</div>
			{/each}
		</dl>
	{:else}
		<p class="text-sm text-light-two_d dark:text-dark-two_d">
			Aún sin horarios. Elige los días y la hora en que atiendes.
		</p>
	{/if}

	<div class="space-y-3 rounded-2xl bg-light-one_d p-3 dark:bg-dark-one_d">
		<div role="group" aria-label="Días con este horario" class="flex flex-wrap gap-1">
			{#each DIAS_SEMANA as dia (dia)}
				<button
					type="button"
					aria-pressed={dias.includes(dia)}
					aria-label={DIA_SEMANA_LABEL[dia]}
					onclick={() => alternarDia(dia)}
					class={[
						'h-9 min-w-10 rounded-lg px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-light-three dark:focus-visible:outline-dark-three',
						dias.includes(dia)
							? 'bg-light-three text-light-one dark:bg-dark-three dark:text-dark-one'
							: 'bg-light-one text-light-two_d dark:bg-dark-one dark:text-dark-two_d'
					]}
				>
					{DIA_SEMANA_LABEL[dia].slice(0, 2)}
				</button>
			{/each}
		</div>
		{#each turnos as turno, indice (indice)}
			<div class="flex flex-wrap items-center gap-2">
				<input
					type="time"
					step="300"
					class={claseHora}
					aria-label="Turno {indice + 1}, abre"
					bind:value={turno.desde}
				/>
				<span class="text-sm text-light-two_d dark:text-dark-two_d">a</span>
				<input
					type="time"
					step="300"
					class={claseHora}
					aria-label="Turno {indice + 1}, cierra"
					bind:value={turno.hasta}
				/>
				{#if indice === 1}
					<button type="button" class={enlaceTexto} onclick={() => (turnos = [turnos[0]])}>
						Quitar turno
					</button>
				{/if}
			</div>
		{/each}
		{#if errorRapido}
			<p class="text-xs font-medium text-light-error dark:text-dark-error" role="alert">
				{errorRapido}
			</p>
		{/if}
		<div class="flex flex-wrap items-center justify-between gap-2">
			{#if turnos.length === 1}
				<button type="button" class={enlaceTexto} onclick={segundoTurno}>
					Atiendo en dos turnos
				</button>
			{/if}
			<Button variant="secondary" size="sm" class="ml-auto" onclick={aplicar}>
				Poner este horario
			</Button>
		</div>
	</div>

	<Desplegable titulo="Ajustar día por día" forzarAbierto={hayErrores}>
		<ul class="divide-y divide-light-four/40 dark:divide-dark-one_d">
			{#each DIAS_SEMANA as dia (dia)}
				{@const franjas = horarios
					.map((franja, indice) => ({ franja, indice }))
					.filter(({ franja }) => franja.dia_semana === dia)}
				<li class="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-start">
					<span class="w-24 shrink-0 pt-1.5 text-sm font-medium text-light-two dark:text-dark-two">
						{DIA_SEMANA_LABEL[dia]}
					</span>
					<div class="min-w-0 flex-1 space-y-2">
						{#each franjas as { franja, indice } (indice)}
							<div>
								<div class="flex items-center gap-2">
									<input
										type="time"
										step="300"
										class={claseHora}
										aria-label="{DIA_SEMANA_LABEL[dia]}, desde"
										bind:value={horarios[indice].hora_inicio}
									/>
									<span class="text-sm text-light-two_d dark:text-dark-two_d">a</span>
									<input
										type="time"
										step="300"
										class={claseHora}
										aria-label="{DIA_SEMANA_LABEL[dia]}, hasta"
										bind:value={horarios[indice].hora_fin}
									/>
									<button
										type="button"
										onclick={() => quitar(indice)}
										aria-label="Quitar el horario de {franja.hora_inicio} del {DIA_SEMANA_LABEL[
											dia
										].toLowerCase()}"
										class="grid size-8 place-items-center rounded-lg text-light-two_d hover:bg-light-one_d hover:text-light-error dark:text-dark-two_d dark:hover:bg-dark-one_d dark:hover:text-dark-error"
									>
										<XIcon class="size-4" />
									</button>
								</div>
								{#if errorDe(indice)}
									<p class="mt-1 text-xs font-medium text-light-error dark:text-dark-error">
										{errorDe(indice)}
									</p>
								{/if}
							</div>
						{:else}
							<p class="pt-1.5 text-sm text-light-four_d dark:text-dark-four_d">Cerrado</p>
						{/each}
					</div>
					<button
						type="button"
						onclick={() => agregar(dia)}
						class="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg px-2.5 text-sm font-medium text-light-two_d hover:bg-light-one_d hover:text-light-two dark:text-dark-two_d dark:hover:bg-dark-one_d dark:hover:text-dark-two"
					>
						<PlusIcon class="size-4" />
						<span class="sr-only">Agregar horario el {DIA_SEMANA_LABEL[dia].toLowerCase()}</span>
						<span aria-hidden="true">Horario</span>
					</button>
				</li>
			{/each}
		</ul>
	</Desplegable>
</fieldset>
