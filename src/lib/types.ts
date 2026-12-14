export interface Storefront {
	publicName: string;
	logoUrl: string;
	faviconUrl: string;
	heroImageUrl: string;
	heroTitle: string;
	heroDescription: string;
	contactEmail: string;
	contactPhone: string;
	addressLine1: string;
	city: string;
	province: string;
	postalCode: string;
	countryCode: string;
	allowPickup: boolean;
	allowDelivery: boolean;
	minimumOrderAmount: number;
	currencyCode: string;
}

export interface ProductVariant {
	id: string;
	label: string;
	price: number;
	image?: string;
	images?: string[];
	sku?: string;
}

export interface Product {
	id: string;
	name: string;
	categoryId?: string;
	currencyCode: string;
	featured: boolean;
	image: string;
	images: string[];
	variants: ProductVariant[];
	description?: string;
}

export interface CatalogCategory {
	id: string;
	name: string;
}

export interface CatalogPage {
	products: Product[];
	page: number;
	size: number;
	total: number;
}

export interface CartItem {
	product: Product;
	variant: ProductVariant;
	quantity: number;
}
