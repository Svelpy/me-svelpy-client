<script lang="ts">
	import { AlternativaWhatsapp, FondoTarjetas, ReservaEnlace } from '../ui/index.ts';
	import { CIERRE, LOGOS } from '../landing.content.ts';
</script>

<section
	id="contacto"
	aria-labelledby="cierre-titulo"
	class="relative isolate overflow-hidden bg-white py-24 text-ink sm:py-32 dark:bg-plum-900 dark:text-white"
>
	<FondoTarjetas semilla={1} />
	<!-- Isotipo a gran escala: barras del color del fondo, casi invisibles, y cápsulas naranjas
	     encendidas. En modo claro van las barras blancas; en oscuro, las ciruela. -->
	<img
		src={LOGOS.isotipoOscuro}
		alt=""
		width="786"
		height="458"
		class="pointer-events-none absolute top-1/2 -right-60 hidden h-95 w-auto -translate-y-1/2 min-[1400px]:block dark:hidden!"
	/>
	<img
		src={LOGOS.isotipoClaro}
		alt=""
		width="786"
		height="458"
		class="pointer-events-none absolute top-1/2 -right-60 hidden h-95 w-auto -translate-y-1/2 dark:min-[1400px]:block"
	/>

	<div class="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<h2
			id="cierre-titulo"
			class="max-w-[14ch] font-display text-[2.5rem] leading-[0.98] font-bold tracking-[-0.04em] text-balance sm:text-6xl lg:text-[4.25rem]"
		>
			{CIERRE.titulo}
		</h2>
		<ReservaEnlace class="mt-10" />
		<AlternativaWhatsapp class="mt-10 border-t border-line pt-6 dark:border-plum-800" />
	</div>
</section>
