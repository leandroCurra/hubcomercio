<script lang="ts">
	import './page.css';
	import type { Product } from '$lib/types';
	import Header from '$lib/components/Header.svelte';
	import HeroBanner from '$lib/components/HeroBanner.svelte';
	import ProductGallery from '$lib/components/ProductGallery.svelte';
	import ProductDetails from '$lib/components/ProductDetails.svelte';
	import ProductGrid from '$lib/components/ProductGrid.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import CartDrawer from '$lib/components/CartDrawer.svelte';
	import Toast from '$lib/components/Toast.svelte';

	let { data } = $props();

	const store = $derived(data.storefront);
	const storeName = $derived(store.publicName);

	let selectedProduct = $state<Product | null>(null);
	let selectedVariantId = $state('');
	const activeProduct = $derived(selectedProduct ?? data.catalog.products[0]);
	const selectedVariant = $derived(activeProduct?.variants.find((variant) => variant.id === selectedVariantId));
	const gallery = $derived(selectedVariant?.images?.length ? selectedVariant.images : activeProduct?.images ?? []);

	$effect(() => {
		data.catalog;
		selectedProduct = null;
		selectedVariantId = '';
	});

	function handleSelectProduct(product: Product) {
		if (product.id !== activeProduct?.id) selectedVariantId = '';
		selectedProduct = product;
		const el = document.getElementById('producto-detalle');
		if (el) {
			el.scrollIntoView({ behavior: 'smooth' });
		}
	}
</script>

<svelte:head>
	<title>{storeName}</title>
	<meta name="description" content={`Comprá online en ${storeName}.`} />
</svelte:head>

<div
	class="store-wrapper"
	style={`
		--primary: #111827;
		--secondary: #374151;
		--accent: #e52024;
		--surface: #FFFFFF;
		--text: #111827;
		--heading: 'Work Sans', sans-serif;
		--body: 'Work Sans', sans-serif;
	`}
>
	<!-- Global Navigation Header -->
	<Header {store} {storeName} search={data.filters.search} categoryId={data.filters.categoryId} />

	<!-- Initial Hero Banner (Casarena style) -->
	<HeroBanner {store} {storeName} />

	<!-- Breadcrumb -->
	<nav class="breadcrumb" aria-label="Ruta de navegación">
		<a href="/">Home</a>
		<span>|</span>
		<a href="#catalogo">Productos</a>
		{#if activeProduct}<span>|</span><b>{activeProduct.name}</b>{/if}
	</nav>

	<!-- Main Product Detail View (PDP) -->
	{#if activeProduct}
		{#key activeProduct.id}
			<main id="producto-detalle" class="product-section">
				{#key gallery}
					<ProductGallery images={gallery} name={activeProduct.name} />
				{/key}
				<ProductDetails product={activeProduct} {store} onVariantSelected={(id) => (selectedVariantId = id)} />
			</main>
		{/key}
	{/if}

	<!-- Product Catalog & Filters (PLP) -->
	{#key data.catalog}
		<ProductGrid
			initial={data.catalog}
			categories={data.categories}
			filters={data.filters}
			failed={data.catalogFailed}
			{store}
			onSelectProduct={handleSelectProduct}
		/>
	{/key}

	<!-- Global Footer -->
	<Footer {store} {storeName} />

	<!-- Slide-over Cart Drawer -->
	<CartDrawer />

	<!-- Toast Notifications -->
	<Toast />
</div>

<style>
	.store-wrapper {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		background: #fff;
	}
</style>
