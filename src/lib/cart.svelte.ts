import type { CartItem, Product, ProductVariant } from './types';

class CartState {
	items = $state<CartItem[]>([]);
	isDrawerOpen = $state(false);
	isMenuOpen = $state(false);
	isFiltersOpen = $state(false);
	toastMessage = $state<string | null>(null);

	get totalCount() {
		return this.items.reduce((sum, item) => sum + item.quantity, 0);
	}

	get totals() {
		const totals = new Map<string, number>();
		for (const { product, variant, quantity } of this.items) {
			totals.set(product.currencyCode, (totals.get(product.currencyCode) ?? 0) + variant.price * quantity);
		}
		return totals;
	}

	addToCart(product: Product, variant: ProductVariant) {
		const existing = this.items.find((item) => item.variant.id === variant.id);
		if (existing) {
			existing.quantity += 1;
		} else {
			this.items.push({ product, variant, quantity: 1 });
		}
		this.isDrawerOpen = true;
	}

	removeFromCart(index: number) {
		this.items.splice(index, 1);
	}

	showToast(msg: string) {
		this.toastMessage = msg;
		setTimeout(() => {
			if (this.toastMessage === msg) {
				this.toastMessage = null;
			}
		}, 2200);
	}

	closeAll() {
		this.isDrawerOpen = false;
		this.isMenuOpen = false;
		this.isFiltersOpen = false;
	}
}

export const cart = new CartState();
