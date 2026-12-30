import { describe, expect, it } from 'vitest';
import { tarjetaContactoSchema } from './tarjetaContacto.schema.ts';

const valorDe = (tipo: 'email' | 'website', valor: string) =>
	tarjetaContactoSchema.parse({ tipo, valor }).valor;

describe('contacto: se envía como lo guarda la API', () => {
	it('el sitio sin protocolo recibe https://', () => {
		expect(valorDe('website', 'www.misitio.com')).toBe('https://www.misitio.com');
		expect(valorDe('website', 'https://misitio.com/citas')).toBe('https://misitio.com/citas');
	});

	it('rechaza un sitio con http://', () => {
		const resultado = tarjetaContactoSchema.safeParse({
			tipo: 'website',
			valor: 'http://misitio.com'
		});
		expect(resultado.success).toBe(false);
		expect(resultado.error?.issues[0].message).toBe(
			'Usa una dirección segura, que empiece con https://'
		);
	});

	it('el correo queda igual', () => {
		expect(valorDe('email', 'nombre@dominio.com')).toBe('nombre@dominio.com');
	});
});
