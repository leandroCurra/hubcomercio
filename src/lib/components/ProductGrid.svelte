<script lang="ts">
	import { cart } from '$lib/cart.svelte';
	import { formatMoney } from '$lib/storefront';
	import type { CatalogCategory, CatalogPage, Product, Storefront } from '$lib/types';
	import { goto, invalidateAll } from '$app/navigation';

	let { initial, categories, filters, failed, store, onSelectProduct }: {
		initial: CatalogPage;
		categories: CatalogCategory[];
		filters: { search: string; categoryId: string };
		failed: boolean;
		store: Storefront;
		onSelectProduct: (product: Product) => void;
	} = $props();

	let columns = $state<'four' | 'six'>('four');
	let sortBy = $state('featured');
	let likedProducts = $state<Set<string>>(new Set());
	let appended = $state<Product[]>([]);
	let pagination = $state<CatalogPage | null>(null);
	let loading = $state(false);
	let loadError = $state(false);
	const products = $derived([...initial.products, ...appended]);
	const current = $derived(pagination ?? initial);
	const prices = $derived(new Map(products.map((product) => [
		product.id,
		product.variants.length ? Math.min(...product.variants.map((variant) => variant.price)) : undefined
	])));

	function catalogUrl(categoryId: string) {
		const query = new URLSearchParams();
		if (filters.search) query.set('search', filters.search);
		if (categoryId) query.set('categoryId', categoryId);
		return query;
	}

	function changeCategory(categoryId: string) {
		cart.isFiltersOpen = false;
		void goto(`/?${catalogUrl(categoryId)}#catalogo`);
	}

	async function loadMore() {
		if (loading) return;
		loading = true;
		loadError = false;
		const query = catalogUrl(filters.categoryId);
		query.set('page', String(current.page + 1));
		try {
			const response = await fetch(`/catalogo/productos?${query}`);
			if (!response.ok) throw new Error(String(response.status));
			const next: CatalogPage = await response.json();
			const seen = new Set(products.map((product) => product.id));
			appended = [...appended, ...next.products.filter((product) => !seen.has(product.id))];
			pagination = next;
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	}

	function toggleFavorite(id: string, e: MouseEvent) {
		e.stopPropagation();
		const next = new Set(likedProducts);
		if (next.has(id)) {
			next.delete(id);
		} else {
			next.add(id);
			cart.showToast('Agregado a favoritos');
		}
		likedProducts = next;
	}

	const sortedProducts = $derived.by(() => {
		const list = [...products];
		if (sortBy === 'low' || sortBy === 'high') {
			const direction = sortBy === 'low' ? 1 : -1;
			list.sort((a, b) => {
				const left = prices.get(a.id);
				const right = prices.get(b.id);
				if (left === undefined) return right === undefined ? 0 : 1;
				if (right === undefined) return -1;
				return direction * (left - right);
			});
		} else if (sortBy === 'name') {
			list.sort((a, b) => a.name.localeCompare(b.name));
		}
		return list;
	});
</script>

<div class="catalog" id="catalogo">
	<section class="catalog-content">
		<div class="heading">
			<h1>PRODUCTOS</h1>
			{#if !failed}<p>{current.total} productos publicados</p>{/if}
		</div>

		<!-- Filter and View Bar -->
		<div class="filterbar">
			<button
				class="filter-open"
				onclick={() => (cart.isFiltersOpen = true)}
			>
				FILTRAR +
			</button>

			<div class="view-controls">
				<span>VER</span>
				<button
					class:on={columns === 'four'}
					onclick={() => (columns = 'four')}
					aria-label="4 columnas"
				>
					▦
				</button>
				<button
					class:on={columns === 'six'}
					onclick={() => (columns = 'six')}
					aria-label="6 columnas"
				>
					▦
				</button>
			</div>

			<label class="sort-label">
				ORDENAR POR
				<select bind:value={sortBy}>
					<option value="featured">Destacados</option>
					<option value="low">Menor precio</option>
					<option value="high">Mayor precio</option>
					<option value="name">Nombre</option>
				</select>
			</label>
		</div>

		<!-- Filter Drawer -->
		<aside class="filters-drawer" class:open={cart.isFiltersOpen}>
			<button
				class="filter-close"
				onclick={() => (cart.isFiltersOpen = false)}
				aria-label="Cerrar filtros"
			>
				×
			</button>
			<h2>FILTRAR</h2>

			<fieldset>
				<legend>Categoría</legend>
				<label class="checkbox-label">
					<input type="radio" name="filterCategory" checked={!filters.categoryId}
						onchange={() => changeCategory('')} />
					Todas
				</label>
				{#each categories as category (category.id)}
					<label class="checkbox-label">
						<input type="radio" name="filterCategory" checked={filters.categoryId === category.id}
							onchange={() => changeCategory(category.id)} />
						{category.name}
					</label>
				{/each}
			</fieldset>

		</aside>

		{#if failed}
			<p role="alert">No pudimos cargar los productos.</p>
			<button class="clear-btn" onclick={() => invalidateAll()}>Reintentar</button>
		{:else if products.length === 0}
			<p>{filters.search || filters.categoryId ? 'No encontramos productos para esta búsqueda.' : 'Todavía no hay productos publicados.'}</p>
		{/if}
		<!-- Product Grid -->
		<div class="grid" class:six={columns === 'six'}>
			{#each sortedProducts as product (product.id)}
				{@const price = prices.get(product.id)}
				<div
					class="card"
					onclick={() => onSelectProduct?.(product)}
					role="button"
					tabindex="0"
					onkeydown={(e) => e.key === 'Enter' && onSelectProduct?.(product)}
				>
					<div class="photo">
						<button
							class="heart"
							class:liked={likedProducts.has(product.id)}
							onclick={(e) => toggleFavorite(product.id, e)}
							aria-label="Favorito"
						>
							{likedProducts.has(product.id) ? '♥' : '♡'}
						</button>

						{#if product.image}
							<img src={product.image} alt={product.name} loading="lazy" />
							{#if product.images[1]}
								<img class="hover-img" src={product.images[1]} alt="" loading="lazy" />
							{/if}
						{:else}
							<span class="photo-placeholder">Sin imagen</span>
						{/if}
					</div>

					<div class="info">
						<h2>{product.name}</h2>
						<div class="prices">
							{#if price !== undefined}
								<strong>{product.variants.some((variant) => variant.price !== price) ? 'Desde ' : ''}{formatMoney(price, product.currencyCode || store.currencyCode)}</strong>
							{:else}
								<span>No disponible para compra</span>
							{/if}
						</div>
						<button
							class="buy-btn"
							onclick={(e) => {
								e.stopPropagation();
								onSelectProduct?.(product);
							}}
						>
							VER PRODUCTO
						</button>
					</div>
				</div>
			{/each}
		</div>
		{#if (current.page + 1) * current.size < current.total}
			{#if loadError}<p role="alert">No pudimos cargar más productos. Volvé a intentar.</p>{/if}
			<button class="clear-btn" disabled={loading} onclick={loadMore}>
				{loading ? 'Cargando…' : 'Cargar más'}
			</button>
		{/if}
	</section>
</div>

<style>
	.photo-placeholder { display: grid; height: 100%; place-items: center; }
	.catalog {
		width: 100%;
	}

	.catalog-content {
		padding: 35px 2.6vw 80px;
	}

	.heading {
		text-align: center;
		margin-bottom: 25px;
	}

	.heading h1 {
		font-size: 26px;
		font-weight: 500;
		letter-spacing: 2px;
		margin: 4px 0;
	}

	.heading p {
		font-size: 11px;
		color: #777;
		margin: 0;
	}

	.filterbar {
		margin: 30px 0 25px;
		border-top: 1px solid #ddd;
		border-bottom: 1px solid #ddd;
		height: 60px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 11px;
	}

	.filter-open {
		font-size: 11px;
		font-weight: 600;
		background: none;
		border: 0;
		cursor: pointer;
		color: #111;
		letter-spacing: 0.5px;
	}

	.view-controls {
		display: flex;
		gap: 12px;
		align-items: center;
		margin-left: auto;
		margin-right: 35px;
		color: #777;
	}

	.view-controls button {
		background: none;
		border: 0;
		cursor: pointer;
		opacity: 0.35;
		font-size: 19px;
		padding: 0;
		color: #111;
		transition: opacity 0.2s;
	}

	.view-controls button.on {
		opacity: 1;
	}

	.sort-label {
		display: flex;
		gap: 12px;
		align-items: center;
		color: #555;
	}

	.sort-label select {
		border: 0;
		border-bottom: 1px solid #aaa;
		background: #fff;
		font-size: 11px;
		padding: 6px 15px 6px 4px;
		font-family: inherit;
		outline: 0;
		cursor: pointer;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 46px 12px;
		transition: grid-template-columns 0.3s;
	}

	.grid.six {
		grid-template-columns: repeat(6, 1fr);
	}

	.card {
		min-width: 0;
		cursor: pointer;
		outline: 0;
	}

	.photo {
		position: relative;
		aspect-ratio: 2 / 3;
		background: #f5f5f5;
		overflow: hidden;
	}

	.photo img {
		position: absolute;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: opacity 0.3s ease;
	}

	.photo .hover-img {
		opacity: 0;
	}

	.photo:hover .hover-img {
		opacity: 1;
	}

	.heart {
		position: absolute;
		right: 10px;
		top: 9px;
		z-index: 2;
		font-size: 20px;
		background: none;
		border: 0;
		cursor: pointer;
		color: #333;
		padding: 2px;
	}

	.heart.liked {
		color: #e52024;
	}

	.info {
		text-align: center;
		padding: 13px 4px;
	}

	.info h2 {
		font-weight: 400;
		font-size: 13px;
		margin: 0 0 4px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.prices {
		font-size: 12px;
	}

	.prices strong {
		font-weight: 600;
		margin-right: 6px;
	}

	.buy-btn {
		width: 100%;
		height: 36px;
		border: 1px solid #111;
		background: #fff;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.5px;
		margin-top: 10px;
		opacity: 0;
		cursor: pointer;
		transition: all 0.2s;
	}

	.card:hover .buy-btn {
		opacity: 1;
	}

	.buy-btn:hover {
		background: #111;
		color: #fff;
	}

	/* Filters Drawer */
	.filters-drawer {
		position: fixed;
		z-index: 45;
		left: 0;
		top: 0;
		bottom: 0;
		width: min(90vw, 380px);
		background: #fff;
		padding: 50px 30px;
		transform: translateX(-100%);
		transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
		box-shadow: 4px 0 25px rgba(0, 0, 0, 0.15);
	}

	.filters-drawer.open {
		transform: none;
	}

	.filter-close {
		position: absolute;
		right: 20px;
		top: 15px;
		font-size: 30px;
		border: 0;
		background: none;
		cursor: pointer;
	}

	.filters-drawer h2 {
		font-size: 16px;
		font-weight: 600;
		letter-spacing: 1px;
		margin: 0 0 10px;
	}

	.filters-drawer fieldset {
		border: 0;
		border-top: 1px solid #eee;
		padding: 20px 0;
		margin: 0;
	}

	.filters-drawer legend {
		font-size: 12px;
		font-weight: 600;
		margin-bottom: 10px;
	}

	.checkbox-label {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		margin: 10px 0;
		cursor: pointer;
	}

	.clear-btn {
		font-size: 11px;
		text-decoration: underline;
		background: none;
		border: 0;
		cursor: pointer;
		color: #555;
		margin-top: 10px;
	}

	@media (max-width: 980px) {
		.catalog-content {
			padding: 20px 10px 55px;
		}

		.view-controls {
			display: none;
		}

		.grid,
		.grid.six {
			grid-template-columns: repeat(2, 1fr);
			gap: 30px 8px;
		}

		.buy-btn {
			opacity: 1;
			height: 34px;
		}
	}
</style>
