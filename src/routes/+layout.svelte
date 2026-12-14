<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';

	let { children, data } = $props();
</script>

<svelte:head>
	<link rel="icon" href={data?.storefront.faviconUrl || favicon} />
</svelte:head>

{@render children()}
