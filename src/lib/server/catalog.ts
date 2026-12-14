import type { CatalogCategory, CatalogPage, Product } from '$lib/types';
import { imageUrl } from '$lib/storefront';
import { apiBase, webHeaders, webUrl } from './web-api';

const pageSize = 20;
export const emptyCatalog: CatalogPage = { products: [], page: 0, size: pageSize, total: 0 };

interface ApiProduct {
	id: string;
	name: string;
	categoryId?: string;
	currencyCode: string;
	featured: boolean;
	description?: string;
	images: { url: string; variantId?: string; primary: boolean; sortOrder: number }[];
	variants: {
		id: string;
		name?: string;
		sku?: string;
		price: number;
		optionValues: { label: string }[];
	}[];
}

export function catalogFilters(url: URL) {
	const search = (url.searchParams.get('search') ?? '').trim().slice(0, 200);
	const category = url.searchParams.get('categoryId') ?? '';
	const categoryId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(category) ? category : '';
	return { search, categoryId };
}

function mapProduct(product: ApiProduct): Product {
	const images = [...product.images].sort((a, b) => Number(b.primary) - Number(a.primary) || a.sortOrder - b.sortOrder)
		.map((image) => ({ ...image, url: imageUrl(image.url, apiBase) })).filter((image) => image.url);
	const activeIds = new Set(product.variants.map((variant) => variant.id));
	const gallery = [...new Set(images.filter((image) => !image.variantId || activeIds.has(image.variantId)).map((image) => image.url))];
	return {
		id: product.id,
		name: product.name,
		categoryId: product.categoryId,
		currencyCode: product.currencyCode,
		featured: product.featured,
		description: product.description,
		image: gallery[0] ?? '',
		images: gallery,
		variants: product.variants.map((variant) => ({
			id: variant.id,
			label: variant.optionValues.map((option) => option.label).filter(Boolean).join(' / ')
				|| variant.name?.trim() || variant.sku || 'Única',
			price: variant.price,
			sku: variant.sku,
			image: images.find((image) => image.variantId === variant.id)?.url,
			images: [...new Set(images.filter((image) => image.variantId === variant.id).map((image) => image.url))]
		}))
	};
}

export async function getCatalog(fetch: typeof globalThis.fetch, slug: string, url: URL, page: number): Promise<CatalogPage> {
	const { search, categoryId } = catalogFilters(url);
	const query = new URLSearchParams({ page: String(page), size: String(pageSize) });
	if (search) query.set('search', search);
	if (categoryId) query.set('categoryId', categoryId);
	const response = await fetch(webUrl(slug, `catalog/products?${query}`), { headers: webHeaders });
	if (!response.ok) throw new Error(`Catalog returned ${response.status}`);
	const result: { content: ApiProduct[]; page: number; size: number; total: number } = await response.json();
	return { products: result.content.map(mapProduct), page: result.page, size: result.size, total: result.total };
}

export async function getCategories(fetch: typeof globalThis.fetch, slug: string): Promise<CatalogCategory[]> {
	const response = await fetch(webUrl(slug, 'catalog/categories'), { headers: webHeaders });
	if (!response.ok) throw new Error(`Catalog categories returned ${response.status}`);
	const categories: (CatalogCategory & { active: boolean })[] = await response.json();
	return categories.filter((category) => category.active).map(({ id, name }) => ({ id, name }));
}
