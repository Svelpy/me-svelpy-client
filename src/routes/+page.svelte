<script lang="ts">
	import {
		ClosingSection,
		DesignSection,
		FaqSection,
		FeaturesSection,
		HeroSection,
		LandingFooter,
		LandingNavbar,
		LandingSeo,
		SeoGeoSection,
		StartSection
	} from '#lib/components/features/landing/index.ts';
</script>

<LandingSeo />

<!-- data-area="landing": layout.css ajusta el esquema de color y el scrollbar al modo elegido -->
<div
	data-area="landing"
	class="bg-white font-sans text-ink antialiased dark:bg-plum-900 dark:text-white"
>
	<a
		href="#contenido"
		class="sr-only rounded-full bg-secondary-600 px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]"
	>
		Saltar al contenido
	</a>

	<LandingNavbar />

	<main id="contenido">
		<HeroSection />
		<FeaturesSection />
		<DesignSection />
		<SeoGeoSection />
		<StartSection />
		<FaqSection />
		<ClosingSection />
	</main>

	<LandingFooter />
</div>
