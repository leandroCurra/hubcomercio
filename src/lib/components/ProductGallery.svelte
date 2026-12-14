<script lang="ts">
	let { images = [], name = 'Producto' }: { images: string[]; name: string } = $props();

	let current = $state(0);
	let startX = 0;

	function next() {
		current = (current + 1) % images.length;
	}

	function prev() {
		current = (current - 1 + images.length) % images.length;
	}

	function goTo(index: number) {
		current = index;
	}

	function handleTouchStart(e: TouchEvent) {
		startX = e.touches[0].clientX;
	}

	function handleTouchEnd(e: TouchEvent) {
		const diff = e.changedTouches[0].clientX - startX;
		if (images.length > 1 && Math.abs(diff) > 40) {
			if (diff < 0) next();
			else prev();
		}
	}
</script>

<section class="gallery">
	{#if images.length === 0}<p>Sin imagen</p>{/if}

	<div
		class="track"
		role="region"
		aria-label="Carrusel de imágenes de producto"
		style={`transform: translateX(-${current * 100}%);`}
		ontouchstart={handleTouchStart}
		ontouchend={handleTouchEnd}
	>
		{#each images as img, i}
			<figure>
				<img src={img} alt={`${name} - imagen ${i + 1}`} />
			</figure>
		{/each}
	</div>

	{#if images.length > 1}
		<button class="arrow prev" onclick={prev} aria-label="Foto anterior">‹</button>
		<button class="arrow next" onclick={next} aria-label="Foto siguiente">›</button>

		<div class="dots">
			{#each images as _, i}
				<button
					class:active={current === i}
					onclick={() => goTo(i)}
					aria-label={`Ir a foto ${i + 1}`}
				></button>
			{/each}
		</div>
	{/if}
</section>

<style>
	.gallery {
		position: relative;
		overflow: hidden;
		background: #f5f5f5;
		width: 100%;
		aspect-ratio: 2 / 3;
		align-self: start;
	}

	.track {
		height: 100%;
		display: flex;
		transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.track figure {
		margin: 0;
		min-width: 100%;
		height: 100%;
		display: flex;
		align-items: flex-start;
		justify-content: center;
	}

	.track img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.arrow {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		font-size: 40px;
		color: #333;
		padding: 15px 20px;
		background: rgba(255, 255, 255, 0.5);
		border: 0;
		cursor: pointer;
		z-index: 5;
		transition: background 0.2s;
	}

	.arrow:hover {
		background: rgba(255, 255, 255, 0.9);
	}

	.prev {
		left: 10px;
	}

	.next {
		right: 10px;
	}

	.dots {
		position: absolute;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		gap: 8px;
		z-index: 5;
	}

	.dots button {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #bbb;
		border: 0;
		padding: 0;
		cursor: pointer;
		transition: background 0.2s;
	}

	.dots button.active {
		background: #111;
		width: 20px;
		border-radius: 4px;
	}

	@media (max-width: 980px) {
		.arrow {
			font-size: 30px;
			padding: 10px 14px;
		}
	}
</style>
