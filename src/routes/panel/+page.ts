import { redirect } from '@sveltejs/kit';
import { getHomeRoute } from '#lib/utils/rbac.utils.ts';
import { resolveStaticRoute } from '#lib/utils/resolveRoute.ts';
import type { PageLoad } from './$types';

// /panel no tiene página propia: cada rol va a su inicio
export const load: PageLoad = async ({ parent }) => {
	const { role } = await parent();
	redirect(307, resolveStaticRoute(getHomeRoute(role)));
};
