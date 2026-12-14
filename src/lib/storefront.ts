import type { Storefront } from './types';

type StorefrontResponse = Partial<Record<keyof Storefront, unknown>>;

function cleanText(value: unknown): string {
	return typeof value === 'string' ? value.trim() : '';
}

export function imageUrl(value: unknown, apiBase: string): string {
	const path = cleanText(value);
	if (!path) return '';

	try {
		const url = new URL(path, new URL(apiBase).origin);
		return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
	} catch {
		return '';
	}
}

export function normalizeStorefront(
	response: StorefrontResponse | null,
	subdomain: string | null,
	apiBase: string
): Storefront {
	const settings = response ?? {};
	const minimum = settings.minimumOrderAmount;
	const currency = cleanText(settings.currencyCode).toUpperCase();
	const fallbackName = subdomain?.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

	return {
		publicName: cleanText(settings.publicName) || fallbackName || 'Penguin Store',
		logoUrl: imageUrl(settings.logoUrl, apiBase),
		faviconUrl: imageUrl(settings.faviconUrl, apiBase),
		heroImageUrl: imageUrl(settings.heroImageUrl, apiBase),
		heroTitle: cleanText(settings.heroTitle),
		heroDescription: cleanText(settings.heroDescription),
		contactEmail: cleanText(settings.contactEmail),
		contactPhone: cleanText(settings.contactPhone),
		addressLine1: cleanText(settings.addressLine1),
		city: cleanText(settings.city),
		province: cleanText(settings.province),
		postalCode: cleanText(settings.postalCode),
		countryCode: cleanText(settings.countryCode),
		allowPickup: typeof settings.allowPickup === 'boolean' ? settings.allowPickup : !subdomain,
		allowDelivery: typeof settings.allowDelivery === 'boolean' ? settings.allowDelivery : !subdomain,
		minimumOrderAmount: typeof minimum === 'number' && Number.isFinite(minimum) && minimum > 0 ? minimum : 0,
		currencyCode: /^[A-Z]{3}$/.test(currency) ? currency : 'ARS'
	};
}

export function formatMoney(amount: number, currencyCode: string): string {
	const number = amount.toLocaleString('es-AR', { maximumFractionDigits: 2 });
	return currencyCode === 'ARS' ? `$ ${number}` : `${currencyCode} ${number}`;
}
