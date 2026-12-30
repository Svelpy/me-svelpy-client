/**
 * Tarjetas del mazo (login, registro y landing): personas ficticias, cada una con un tema real y en
 * la forma pública de la API (`TarjetaPublic`), para que se pinten con la misma `TarjetaVista` que
 * abre un visitante. Los datos son inventados y no salen de la API.
 */
import { valoresDeRubro } from '#lib/config/rubros.config.ts';
import { SECCIONES_ORDEN_POR_DEFECTO } from '#lib/config/seccionesTarjeta.config.ts';
import { TEMAS_TARJETA } from '#lib/config/temasTarjeta.config.ts';
import type {
	TarjetaContactoPublico,
	TarjetaDatos,
	TarjetaPublica,
	TarjetaSocialPublica,
	TarjetaUbicacionPublica
} from '#lib/interfaces/index.ts';
import type { TemaPreset } from '#lib/interfaces/tarjetaTheme.interface.ts';

interface Muestra {
	preset: TemaPreset;
	tipografia: number;
	datos: Partial<TarjetaDatos> & Pick<TarjetaDatos, 'slug' | 'rubro' | 'nombres'>;
	contactos?: Omit<TarjetaContactoPublico, 'id'>[];
	ubicaciones?: Omit<TarjetaUbicacionPublica, 'id' | 'horarios'>[];
	redes?: Omit<TarjetaSocialPublica, 'id'>[];
}

/** Una tarjeta pública completa: lo que no se indica queda vacío, como en una tarjeta recién creada */
export function tarjetaDeMuestra({
	preset,
	tipografia,
	datos,
	contactos = [],
	ubicaciones = [],
	redes = []
}: Muestra): TarjetaPublica {
	const id = `muestra-${datos.slug}`;
	return {
		id,
		prefijo: null,
		apellidos: null,
		cargo: null,
		nombre_empresa: null,
		acerca_de_mi: null,
		profile_url: null,
		photo_usuario_url: null,
		logo_empresa_url: null,
		nombre_empresa_posicion: 'oculto',
		cover_url: null,
		qr_pago_url: null,
		...datos,
		theme: { ...TEMAS_TARJETA[preset].colores, tipografia },
		seo: { meta_title: null, meta_description: null, og_image_url: null, robots_index: false },
		secciones: SECCIONES_ORDEN_POR_DEFECTO.map((clave) => ({ clave, titulo: null })),
		contactos: contactos.map((c, i) => ({ ...c, id: `${id}-contacto-${i}` })),
		ubicaciones: ubicaciones.map((u, i) => ({ ...u, id: `${id}-ubicacion-${i}`, horarios: [] })),
		redes: redes.map((r, i) => ({ ...r, id: `${id}-red-${i}` })),
		educaciones: [],
		certificaciones: [],
		faqs: [],
		vitrina: {
			mostrar_precios: true,
			moneda: 'BOB',
			campo1_nombre: null,
			campo2_nombre: null,
			campo3_nombre: null,
			campo4_nombre: null,
			categorias: [],
			items: []
		}
	};
}

const celular = (valor: string): Omit<TarjetaContactoPublico, 'id'> => ({
	tipo: 'phone',
	valor,
	etiqueta: 'Celular',
	is_wpp: true,
	is_primary: true
});

const correo = (valor: string): Omit<TarjetaContactoPublico, 'id'> => ({
	tipo: 'email',
	valor,
	etiqueta: null,
	is_wpp: false,
	is_primary: true
});

const sede = (direccion: string): Omit<TarjetaUbicacionPublica, 'id' | 'horarios'> => ({
	nombre: null,
	direccion,
	ciudad: 'Santa Cruz de la Sierra',
	departamento: 'Santa Cruz',
	pais: 'Bolivia',
	maps_url: null,
	lat: null,
	lng: null
});

export const MAZO: TarjetaPublica[] = [
	tarjetaDeMuestra({
		preset: 'salud',
		tipografia: 1,
		datos: {
			slug: 'dra-camila-rivas',
			rubro: 'Pediatría',
			prefijo: 'Dra.',
			nombres: 'Camila',
			apellidos: 'Rivas',
			cargo: 'Pediatra',
			acerca_de_mi:
				'Acompaño a las familias desde el primer control del bebé hasta la adolescencia.'
		},
		contactos: [celular('+591 70000001'), correo('camila@ejemplo.com')],
		ubicaciones: [sede('Av. Ejemplo 120, consultorio 4')],
		redes: [{ red: 'calendly', url: 'https://calendly.com/ejemplo', username: null }]
	}),
	tarjetaDeMuestra({
		preset: 'calido',
		tipografia: 2,
		datos: {
			slug: 'chef-diego-salas',
			rubro: 'Gastronomía',
			nombres: 'Diego',
			apellidos: 'Salas',
			cargo: 'Chef a domicilio',
			acerca_de_mi: 'Cenas para celebrar en casa: menú a medida, compras y cocina incluidas.'
		},
		contactos: [celular('+591 70000002'), correo('diego@ejemplo.com')]
	}),
	tarjetaDeMuestra({
		preset: 'creativo',
		tipografia: 4,
		datos: {
			slug: 'mariana-ortiz',
			rubro: 'Fotografía',
			nombres: 'Mariana',
			apellidos: 'Ortiz',
			cargo: 'Fotógrafa de eventos',
			acerca_de_mi: 'Bodas, quinceañeros y eventos de empresa, con entrega en una semana.'
		},
		contactos: [celular('+591 70000003'), correo('mariana@ejemplo.com')],
		ubicaciones: [sede('Calle Ejemplo 45')]
	}),
	tarjetaDeMuestra({
		preset: 'energia',
		tipografia: 6,
		datos: {
			slug: 'luis-mamani',
			rubro: 'Entrenamiento personal',
			nombres: 'Luis',
			apellidos: 'Mamani',
			cargo: 'Entrenador personal',
			acerca_de_mi: 'Planes de fuerza y resistencia, en el gimnasio o al aire libre.'
		},
		contactos: [celular('+591 70000004')],
		ubicaciones: [sede('Av. Ejemplo 900, gimnasio central')]
	}),
	tarjetaDeMuestra({
		preset: 'belleza',
		tipografia: 5,
		datos: {
			slug: 'sofia-mendez',
			rubro: 'Salón de belleza',
			nombres: 'Sofía',
			apellidos: 'Méndez',
			cargo: 'Estilista',
			acerca_de_mi: 'Cortes, color y peinados para eventos, con cita previa.'
		},
		contactos: [celular('+591 70000005'), correo('sofia@ejemplo.com')],
		ubicaciones: [sede('Calle Ejemplo 12, local 3')]
	})
];

/** Una tarjeta con el tema y la tipografía con que nace en su rubro (`rubros.config.ts`) */
function tarjetaDeRubro(muestra: Omit<Muestra, 'preset' | 'tipografia'>): TarjetaPublica {
	const { preset, tipografia } = valoresDeRubro(muestra.datos.rubro);
	return tarjetaDeMuestra({ ...muestra, preset, tipografia });
}

/**
 * Las de la tarjeta que gira en la landing: otros rubros y los otros cinco temas, para que entre el
 * mazo del hero y esta se vean los diez.
 */
export const GIRO: TarjetaPublica[] = [
	tarjetaDeRubro({
		datos: {
			slug: 'abog-valeria-rojas',
			rubro: 'Abogacía',
			prefijo: 'Abog.',
			nombres: 'Valeria',
			apellidos: 'Rojas',
			cargo: 'Abogada de familia',
			acerca_de_mi: 'Divorcios, pensiones y herencias, con la primera consulta por videollamada.'
		},
		contactos: [celular('+591 70000006'), correo('valeria@ejemplo.com')],
		ubicaciones: [sede('Calle Ejemplo 230, oficina 5')],
		redes: [{ red: 'calendly', url: 'https://calendly.com/ejemplo', username: null }]
	}),
	tarjetaDeRubro({
		datos: {
			slug: 'andres-quiroga',
			rubro: 'Desarrollo de software',
			nombres: 'Andrés',
			apellidos: 'Quiroga',
			cargo: 'Desarrollador web',
			acerca_de_mi: 'Sitios y sistemas a medida para negocios que quieren vender en línea.'
		},
		contactos: [celular('+591 70000007'), correo('andres@ejemplo.com')]
	}),
	tarjetaDeRubro({
		datos: {
			slug: 'lic-paula-vargas',
			rubro: 'Psicología',
			prefijo: 'Lic.',
			nombres: 'Paula',
			apellidos: 'Vargas',
			cargo: 'Psicóloga clínica',
			acerca_de_mi: 'Terapia para adultos y parejas, presencial o en línea.'
		},
		contactos: [celular('+591 70000008'), correo('paula@ejemplo.com')],
		ubicaciones: [sede('Av. Ejemplo 55, consultorio 2')]
	}),
	tarjetaDeRubro({
		datos: {
			slug: 'jorge-arce',
			rubro: 'Contaduría pública',
			prefijo: 'Lic.',
			nombres: 'Jorge',
			apellidos: 'Arce',
			cargo: 'Contador público',
			acerca_de_mi: 'Impuestos, planillas y balances para pequeñas empresas.'
		},
		contactos: [celular('+591 70000009'), correo('jorge@ejemplo.com')],
		ubicaciones: [sede('Calle Ejemplo 78, piso 3')]
	}),
	tarjetaDeRubro({
		datos: {
			slug: 'clara-medina',
			rubro: 'Clases particulares',
			nombres: 'Clara',
			apellidos: 'Medina',
			cargo: 'Profesora de matemáticas',
			acerca_de_mi: 'Clases para colegio y preuniversitario, en grupo o una a una.'
		},
		contactos: [celular('+591 70000010'), correo('clara@ejemplo.com')]
	})
];
