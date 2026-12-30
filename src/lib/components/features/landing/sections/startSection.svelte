<!--
	Las dos formas de tener un ME, lado a lado y con el mismo peso visual: crearla uno mismo
	(registro gratis, plan Free hasta publicar) o pedir que la arme el equipo por WhatsApp.
-->
<script lang="ts">
	import { CheckIcon, WhatsappIcon } from '#lib/icons/outline/index.ts';
	import { LandingButton, LandingSection, SectionHeader } from '../ui/index.ts';
	import { CTA_CREAR, CTA_SOLICITAR, EMPEZAR, LANDING_LINKS } from '../landing.content.ts';

	const titulo = 'font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em]';
</script>

<LandingSection id="empezar" labelledby="empezar-titulo" fondo={4}>
	<SectionHeader id="empezar-titulo" title={EMPEZAR.titulo} />

	<div class="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-2">
		<article
			aria-labelledby="empezar-crear"
			class="flex flex-col rounded-[2rem] bg-mist p-6 ring-1 ring-line sm:p-10 dark:bg-plum-950 dark:ring-plum-800"
		>
			<h3 id="empezar-crear" class="{titulo} text-ink dark:text-white">{EMPEZAR.crear.titulo}</h3>
			<p class="mt-2 text-lg text-body dark:text-plum-300">{EMPEZAR.crear.texto}</p>

			<ol class="mt-8 mb-10 flex flex-col gap-4">
				{#each EMPEZAR.crear.pasos as paso, i (paso)}
					<li class="flex items-center gap-4 text-ink dark:text-white">
						<span
							class="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-display font-bold text-white dark:bg-white dark:text-plum-900"
							aria-hidden="true"
						>
							{i + 1}
						</span>
						{paso}
					</li>
				{/each}
			</ol>

			<LandingButton
				href={LANDING_LINKS.registro}
				size="lg"
				class="mt-auto w-full px-5 sm:w-fit sm:px-7"
			>
				{CTA_CREAR}
			</LandingButton>
		</article>

		<article
			aria-labelledby="empezar-solicitar"
			class="flex flex-col rounded-[2rem] bg-ink p-6 text-white sm:p-10 dark:bg-plum-800 dark:ring-1 dark:ring-plum-700"
		>
			<h3 id="empezar-solicitar" class={titulo}>{EMPEZAR.solicitar.titulo}</h3>
			<p class="mt-2 text-lg text-plum-300">{EMPEZAR.solicitar.texto}</p>

			<ul class="mt-8 mb-10 flex flex-col gap-4">
				{#each EMPEZAR.solicitar.puntos as punto (punto)}
					<li class="flex items-center gap-4">
						<span
							class="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-secondary-400"
							aria-hidden="true"
						>
							<CheckIcon class="size-4" />
						</span>
						{punto}
					</li>
				{/each}
			</ul>

			<LandingButton
				href={LANDING_LINKS.solicitarMe}
				external
				variant="secondary"
				tone="dark"
				size="lg"
				class="mt-auto w-full px-5 sm:w-fit sm:px-7"
			>
				<WhatsappIcon class="size-5 shrink-0" />
				{CTA_SOLICITAR}
			</LandingButton>
		</article>
	</div>
</LandingSection>
