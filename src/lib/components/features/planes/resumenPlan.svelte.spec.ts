import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { cuentaDePrueba, planDePrueba } from '../tarjeta/tarjetaDePrueba.ts';
import ResumenPlan from './resumenPlan.svelte';

const enDias = (dias: number) => new Date(Date.now() + dias * 86_400_000).toISOString();

describe('ResumenPlan', () => {
	it('con Free ofrece activar Pro por WhatsApp', async () => {
		const screen = await render(ResumenPlan, {
			cuenta: cuentaDePrueba({ plan: planDePrueba({ codigo: 'free', nombre: 'Free' }) }),
			slug: 'doctora-prueba'
		});
		await expect.element(screen.getByText('Plan Free')).toBeVisible();
		await expect
			.element(screen.getByRole('link', { name: 'Activar Pro' }))
			.toHaveAttribute('href', expect.stringContaining('wa.me'));
	});

	it('con Pro vigente queda callado: sin acción', async () => {
		const screen = await render(ResumenPlan, { cuenta: cuentaDePrueba() });
		await expect.element(screen.getByText('Plan Pro')).toBeVisible();
		await expect.element(screen.getByRole('link')).not.toBeInTheDocument();
	});

	it('avisa cuando el plan vence pronto y ofrece renovarlo', async () => {
		const screen = await render(ResumenPlan, {
			cuenta: cuentaDePrueba({ plan_vence_at: enDias(5) })
		});
		await expect.element(screen.getByText('Tu plan Pro vence en 5 días')).toBeVisible();
		await expect.element(screen.getByRole('link', { name: 'Renovar' })).toBeVisible();
	});

	it('con el plan vencido ofrece renovar Pro', async () => {
		const screen = await render(ResumenPlan, {
			cuenta: cuentaDePrueba({ plan_vence_at: '2020-01-01T00:00:00.000Z' })
		});
		await expect.element(screen.getByText('Tu plan Pro venció')).toBeVisible();
		await expect.element(screen.getByRole('link', { name: 'Renovar Pro' })).toBeVisible();
	});
});
