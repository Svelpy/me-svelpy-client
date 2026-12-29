import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import TarjetaSeo from './tarjetaSeo.svelte';
import { tarjetaDePrueba } from './tarjetaDePrueba.ts';

describe('TarjetaSeo', () => {
	it('deja indexar la tarjeta aunque tenga robots_index en false', async () => {
		const base = tarjetaDePrueba();
		await render(TarjetaSeo, {
			tarjeta: { ...base, seo: { ...base.seo, robots_index: false } },
			url: 'https://me.svelpy.com/dra-ana-perez'
		});
		await expect
			.poll(() => document.head.querySelector('meta[name="robots"]')?.getAttribute('content'))
			.toBe('index, follow');
	});
});
