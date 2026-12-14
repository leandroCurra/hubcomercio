import type { PageServerLoad } from './$types';
import { catalogFilters, emptyCatalog, getCatalog, getCategories } from '$lib/server/catalog';

export const load: PageServerLoad = async ({ fetch, locals, url, setHeaders }) => {
	const filters = catalogFilters(url);
	const slug = locals.subdomain;
	setHeaders({ 'cache-control': 'no-store' });
	if (!slug) return { catalog: emptyCatalog, categories: [], filters, catalogFailed: false };

	const [catalog, categories] = await Promise.allSettled([
		getCatalog(fetch, slug, url, 0),
		getCategories(fetch, slug)
	]);
	if (catalog.status === 'rejected') console.error('Error al cargar catálogo', slug, catalog.reason);
	if (categories.status === 'rejected') console.error('Error al cargar categorías', slug, categories.reason);
	return {
		catalog: catalog.status === 'fulfilled' ? catalog.value : emptyCatalog,
		categories: categories.status === 'fulfilled' ? categories.value : [],
		filters,
		catalogFailed: catalog.status === 'rejected'
	};
};
