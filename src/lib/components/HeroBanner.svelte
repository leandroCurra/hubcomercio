<script lang="ts">
	import type { Storefront } from '$lib/types';

	let { store, storeName }: { store: Storefront; storeName: string } = $props();
</script>

<section class="hero-section">
	<!-- Background Image / Picture -->
	<div class="hero-bg">
		{#if store.heroImageUrl}
			<img src={store.heroImageUrl} alt={storeName} class="bg-img" />
		{:else}
			<picture>
				<source media="(max-width: 768px)" srcset="/assets/banner-mobile.jpg" />
				<img src="/assets/banner-desktop.jpg" alt={storeName} class="bg-img" />
			</picture>
		{/if}
		<!-- Scrim / High-Contrast Dark Gradient Overlay -->
		<div class="hero-scrim"></div>
	</div>

	<!-- Content Container -->
	<div class="hero-container">
		<div class="hero-content">
			<!-- Main Title -->
			<h1 class="hero-title">
				{store.heroTitle || 'MADE FOR SUMMER'}
			</h1>

			<!-- Subtitle / Description -->
			<p class="hero-description">
				{#if store.heroDescription}
					{store.heroDescription}
				{:else}
					Prendas y productos diseñados con la máxima calidad.
					{#if store.city}
						Directo desde {store.city}, venta minorista y mayorista.
					{:else}
						Venta directa online con cuotas sin interés{store.allowDelivery ? ' y envíos garantizados' : ''}.
					{/if}
				{/if}
			</p>
		</div>
	</div>
</section>

<style>
	.hero-section {
		position: relative;
		min-height: clamp(460px, 75vh, 680px);
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		overflow: hidden;
		background: #091216;
	}

	.hero-bg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 1;
	}

	.bg-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		transform: scale(1.02);
		transition: transform 1.2s ease-out;
	}

	.hero-scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			180deg,
			rgba(6, 25, 23, 0.25) 0%,
			rgba(6, 25, 23, 0.55) 45%,
			rgba(6, 25, 23, 0.9) 100%
		);
	}

	.hero-container {
		position: relative;
		z-index: 2;
		width: 100%;
		max-width: 1280px;
		margin: 0 auto;
		padding: 0 clamp(20px, 5vw, 48px) clamp(48px, 8vw, 84px);
	}

	.hero-content {
		display: flex;
		flex-direction: column;
		gap: 16px;
		max-width: 780px;
	}

	.hero-title {
		margin: 0;
		font-size: clamp(32px, 6.5vw, 68px);
		font-weight: 200;
		line-height: 1.05;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: #ffffff;
		font-family: var(--heading, 'Work Sans', sans-serif);
		text-shadow: 0 2px 20px rgba(0, 0, 0, 0.4);
	}

	.hero-description {
		margin: 0;
		max-width: 48ch;
		font-size: clamp(15px, 2vw, 18px);
		font-weight: 300;
		line-height: 1.7;
		color: rgba(255, 255, 255, 0.88);
		font-family: var(--body, 'Work Sans', sans-serif);
		text-wrap: pretty;
	}

	@media (max-width: 640px) {
		.hero-section {
			min-height: clamp(400px, 70vh, 520px);
		}

		.hero-title {
			letter-spacing: 0.16em;
		}

		.hero-container {
			padding-bottom: 40px;
		}
	}
</style>
