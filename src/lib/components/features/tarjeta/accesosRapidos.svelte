<!--
	Lo primero que busca quien abre una tarjeta: escribir, llamar o llegar. Una fila de accesos bajo
	el nombre, solo con lo que la tarjeta tiene y en secciones visibles, para no tener que bajar hasta
	Contacto o Ubicación.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import {
		CalendarEventIcon,
		MailIcon,
		MapPinIcon,
		PhoneIcon,
		WhatsappIcon
	} from '#lib/icons/outline/index.ts';
	import type { TarjetaPublica } from '#lib/interfaces/index.ts';
	import { comoLlegarUrl, mailtoUrl, telUrl, whatsappUrl } from '#lib/utils/contacto.ts';
	import { contactoPrincipal, enlaceAgenda, whatsappPrincipal } from '#lib/utils/tarjeta.ts';
	import TarjetaIcono from './ui/tarjetaIcono.svelte';

	interface Props {
		tarjeta: Pick<TarjetaPublica, 'contactos' | 'ubicaciones' | 'redes' | 'secciones' | 'theme'>;
	}

	let { tarjeta }: Props = $props();

	interface Acceso {
		clave: string;
		etiqueta: string;
		/** Nombre accesible, más preciso que la etiqueta corta */
		descripcion: string;
		href: string;
		externo: boolean;
		icono: Component<{ class?: string }>;
	}

	const accesos = $derived.by((): Acceso[] => {
		const visibles = new Set(tarjeta.secciones.map((s) => s.clave));
		const lista: Acceso[] = [];

		if (visibles.has('contacto')) {
			const whatsapp = whatsappPrincipal(tarjeta.contactos);
			const telefono = contactoPrincipal(tarjeta.contactos, 'phone');
			const correo = contactoPrincipal(tarjeta.contactos, 'email');
			if (whatsapp) {
				lista.push({
					clave: 'whatsapp',
					etiqueta: 'WhatsApp',
					descripcion: 'Escribir por WhatsApp',
					href: whatsappUrl(whatsapp.valor, 'Hola, vi tu tarjeta ME y quiero hacer una consulta.'),
					externo: true,
					icono: WhatsappIcon
				});
			}
			if (telefono) {
				lista.push({
					clave: 'llamar',
					etiqueta: 'Llamar',
					descripcion: `Llamar al ${telefono.valor}`,
					href: telUrl(telefono.valor),
					externo: false,
					icono: PhoneIcon
				});
			}
			if (correo) {
				lista.push({
					clave: 'correo',
					etiqueta: 'Correo',
					descripcion: `Escribir a ${correo.valor}`,
					href: mailtoUrl(correo.valor),
					externo: false,
					icono: MailIcon
				});
			}
		}

		if (visibles.has('ubicacion') && tarjeta.ubicaciones.length > 0) {
			// Con una sola sede, la ruta directa; con varias, la sección para elegir
			const unica = tarjeta.ubicaciones.length === 1 ? tarjeta.ubicaciones[0] : null;
			lista.push({
				clave: 'ubicacion',
				etiqueta: unica ? 'Cómo llegar' : 'Sedes',
				descripcion: unica ? 'Cómo llegar en Google Maps' : 'Ver dónde atiende',
				href: unica ? comoLlegarUrl(unica) : '#ubicacion',
				externo: !!unica,
				icono: MapPinIcon
			});
		}

		const agenda = visibles.has('contacto') ? enlaceAgenda(tarjeta.redes) : undefined;
		if (agenda) {
			lista.push({
				clave: 'agenda',
				etiqueta: 'Agendar',
				descripcion: 'Agendar una cita',
				href: agenda.url,
				externo: true,
				icono: CalendarEventIcon
			});
		}

		return lista;
	});

	const compacto = $derived(accesos.length >= 5);
</script>

{#if accesos.length > 0}
	<!--
		Columnas iguales de hasta 4.5rem. Con 5 o más accesos la fila gana ancho y la letra baja un
		punto, y la etiqueta pasa a dos renglones en vez de cortarse ("Cómo / llegar").
	-->
	<div class={[compacto ? 'px-3' : 'px-5', 'pt-6']}>
		<ul
			class="grid justify-center gap-x-1"
			style:grid-template-columns="repeat({accesos.length}, minmax(0, 4.5rem))"
			aria-label="Accesos rápidos"
		>
			{#each accesos as acceso (acceso.clave)}
				<li class="min-w-0">
					<a
						href={acceso.href}
						target={acceso.externo ? '_blank' : undefined}
						rel="external noopener noreferrer"
						aria-label={acceso.descripcion}
						class="group flex flex-col items-center gap-1.5 rounded-2xl py-1 text-center focus-visible:outline-2 focus-visible:outline-t-primario"
					>
						<TarjetaIcono
							icono={acceso.icono}
							forma={tarjeta.theme.icono_forma}
							class="transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
						/>
						<span
							class={[
								'line-clamp-2 w-full leading-tight font-semibold text-t-texto',
								compacto ? 'text-[0.6875rem]' : 'text-xs'
							]}
							aria-hidden="true"
						>
							{acceso.etiqueta}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
{/if}
