<script lang="ts">
	import { cart } from '$lib/cart.svelte';
	import { formatMoney } from '$lib/storefront';
	import type { Product, Storefront } from '$lib/types';

	let { product, store, onVariantSelected }: {
		product: Product; store: Storefront; onVariantSelected: (variantId: string) => void;
	} = $props();

	let selectedId = $state('');
	const variant = $derived(product.variants.find((item) => item.id === selectedId)
		?? (product.variants.length === 1 ? product.variants[0] : undefined));
	const price = $derived(variant?.price ?? (product.variants.length
		? Math.min(...product.variants.map((item) => item.price))
		: undefined));
	const pickupAddress = $derived([
		store.addressLine1,
		store.city,
		store.province,
		store.postalCode && `CP ${store.postalCode}`,
		store.countryCode
	].filter(Boolean).join(', '));

	const money = (value: number) => formatMoney(value, product.currencyCode || store.currencyCode);

	function handleAddToCart() {
		if (!variant) {
			cart.showToast('Seleccioná una variante');
			return;
		}
		cart.addToCart(product, variant);
	}
</script>

<aside class="details">
	<div class="title-row">
		<h1>{product.name}</h1>
		<button class="share-btn" aria-label="Compartir" onclick={() => cart.showToast('Enlace copiado')}>
			↗
		</button>
	</div>

	<div class="prices">
		{#if price !== undefined}
			<strong>{!variant && product.variants.some((item) => item.price !== price) ? 'Desde ' : ''}{money(price)}</strong>
		{:else}
			<span>No disponible para compra</span>
		{/if}
	</div>

	{#if product.variants.length > 1}
		<div class="option sizes">
			<span class="option-label">Variante</span>
			<div class="size-buttons">
				{#each product.variants as item (item.id)}
					<button class:selected={variant?.id === item.id} onclick={() => { selectedId = item.id; onVariantSelected(item.id); }}>
						{item.label}
					</button>
				{/each}
			</div>
		</div>
	{:else if variant && variant.label !== 'Única'}
		<p class="option-label">{variant.label}</p>
	{/if}

	{#if product.variants.length}
		<button class="add-btn" onclick={handleAddToCart}>AGREGAR AL CARRITO</button>
	{/if}

	<!-- Description & SKU -->
	{#if product.description}
		<p class="description">{product.description}</p>
	{/if}

	{#if variant?.sku}
		<p class="sku">SKU: {variant.sku}</p>
	{/if}

	<!-- Collapsible Accordions with Real Storefront Data -->
	<div class="accordions">
		<details>
			<summary>Retiro en local</summary>
			<p>
				{#if store?.allowPickup}
					<b>✓ Retiro en sucursal habilitado</b>
					{#if pickupAddress}
						<br />Podés retirar tu pedido en <span>{pickupAddress}</span>.
					{/if}
				{:else}
					Esta tienda actualmente no ofrece retiro en local comercial.
				{/if}
			</p>
		</details>
		<details>
			<summary>Métodos de envío y entrega</summary>
			<p>
				{#if store?.allowDelivery}
					<b>✓ Envíos a domicilio disponibles</b>
				{:else}
					Por el momento no contamos con envíos a domicilio.
				{/if}
				{#if store.minimumOrderAmount > 0}
					<br /><small>Monto mínimo de compra: {money(store.minimumOrderAmount)}.</small>
				{/if}
			</p>
		</details>
		<details>
			<summary>Medios de pago</summary>
			<p>
				Moneda <b>{store.currencyCode}</b>. Aceptamos tarjetas de débito, crédito y transferencias bancarias. Hasta 3 cuotas sin interés.
			</p>
		</details>
		{#if store.contactEmail || store.contactPhone}
			<details>
				<summary>Contacto y atención comercial</summary>
				<p>
					{#if store?.contactPhone}
						Teléfono / WhatsApp: <a href={`tel:${store.contactPhone}`}>{store.contactPhone}</a><br />
					{/if}
					{#if store?.contactEmail}
						Email: <a href={`mailto:${store.contactEmail}`}>{store.contactEmail}</a>
					{/if}
				</p>
			</details>
		{/if}
	</div>
</aside>

<style>
	.details {
		padding: 30px 3.3vw 60px;
		align-self: start;
	}

	.title-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 15px;
		margin-bottom: 20px;
	}

	.title-row h1 {
		font-size: 21px;
		font-weight: 500;
		margin: 0;
		line-height: 1.25;
	}

	.share-btn {
		font-size: 20px;
		background: none;
		border: 0;
		cursor: pointer;
		color: #555;
		padding: 0;
	}

	.prices {
		display: flex;
		gap: 15px;
		align-items: baseline;
	}

	.prices strong {
		font-size: 20px;
		font-weight: 600;
	}

	.option {
		padding-top: 22px;
	}

	.option-label {
		display: block;
		font-size: 12px;
		margin-bottom: 12px;
		color: #333;
	}

	.size-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.size-buttons button {
		min-width: 50px;
		min-height: 38px;
		padding: 4px 8px;
		border: 1px solid #bcbcbc;
		font-size: 12px;
		background: #fff;
		cursor: pointer;
		transition: all 0.15s;
	}

	.size-buttons button.selected {
		color: #fff;
		background: #111;
		border-color: #111;
	}

	.add-btn {
		height: 49px;
		width: 100%;
		background: #111;
		color: white;
		text-transform: uppercase;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.6px;
		border: 0;
		cursor: pointer;
		transition: background 0.2s;
	}

	.add-btn:hover {
		background: #333;
	}

	.description,
	.sku {
		font-size: 11px;
		line-height: 1.65;
	}

	.description {
		margin: 24px 0 8px;
		color: #444;
	}

	.sku {
		color: #777;
		margin: 0;
	}

	.accordions {
		margin-top: 22px;
		border-top: 1px solid #d7d7d7;
	}

	details {
		border-bottom: 1px solid #d7d7d7;
	}

	summary {
		list-style: none;
		padding: 18px 0;
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::after {
		content: '+';
		font-size: 18px;
		line-height: 1;
	}

	details[open] summary::after {
		content: '−';
	}

	details p {
		font-size: 11px;
		line-height: 1.55;
		color: #555;
		margin: 0 0 18px;
	}

	@media (max-width: 980px) {
		.details {
			padding: 24px 18px 45px;
		}

		.add-btn {
			position: sticky;
			bottom: 10px;
			z-index: 10;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
		}
	}
</style>
