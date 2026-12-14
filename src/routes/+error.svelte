<script lang="ts">
	import { onMount } from 'svelte';

	onMount(() => {
		window.location.href = 'https://corestore.com.ar/';
	});
</script>

<svelte:head>
	<meta http-equiv="refresh" content="0;url=https://corestore.com.ar/" />
</svelte:head>

<div style="display: grid; place-items: center; min-height: 100vh; font-family: sans-serif; text-align: center; padding: 20px;">
	<div>
		<p style="font-size: 14px; color: #555;">Redirigiendo a Corestore...</p>
		<a href="https://corestore.com.ar/" style="font-size: 13px; color: #111; text-decoration: underline;">
			Haz clic aquí si no eres redirigido automáticamente
		</a>
	</div>
</div>
