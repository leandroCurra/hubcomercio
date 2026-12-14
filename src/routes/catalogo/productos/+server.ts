import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getCatalog } from '$lib/server/catalog';

export const GET: RequestHandler = async ({ fetch, locals, url }) => {
	const slug = locals.subdomain;
	if (!slug) error(404, 'Tienda no disponible');
	const page = Number(url.searchParams.get('page'));
	if (!Number.isSafeInteger(page) || page < 1 || page > 100_000) error(400, 'Página inválida');

	try {
		const catalog = await getCatalog(fetch, slug, url, page);
		return json(catalog, { headers: { 'cache-control': 'no-store' } });
	} catch (cause) {
		console.error('Error al cargar página del catálogo', slug, cause);
		error(502, 'No pudimos cargar más productos');
	}
};
