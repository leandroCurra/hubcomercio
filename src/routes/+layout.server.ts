import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { normalizeStorefront } from '$lib/storefront';
import { apiBase, webHeaders, webUrl } from '$lib/server/web-api';

const LOG_PREFIX = '[HubComercio][LayoutServer]';

export const load: LayoutServerLoad = async ({ fetch, locals }) => {
	const { subdomain } = locals;
	console.info(`${LOG_PREFIX} Iniciando carga`, { subdomain });

	if (!subdomain) {
		console.info(`${LOG_PREFIX} Solicitud sin subdominio`);
		return {
			subdomain,
			storefront: normalizeStorefront(null, subdomain, apiBase)
		};
	}

	let response: Response;

	try {
		const storefrontUrl = webUrl(subdomain, 'storefront');
		console.info(`${LOG_PREFIX} Consultando storefront`, { subdomain, storefrontUrl });
		response = await fetch(storefrontUrl, { headers: webHeaders });
	} catch (cause) {
		console.error(`${LOG_PREFIX} Error de conexión con storefront`, { subdomain, cause });
		redirect(302, 'https://corestore.com.ar/');
	}

	if (!response.ok) {
		console.warn(`${LOG_PREFIX} Storefront respondió con estado ${response.status}`, {
			subdomain,
			statusText: response.statusText
		});
		redirect(302, 'https://corestore.com.ar/');
	}

	console.info(`${LOG_PREFIX} Storefront cargado correctamente`, {
		subdomain,
		status: response.status
	});

	return {
		subdomain,
		storefront: normalizeStorefront(await response.json(), subdomain, apiBase)
	};
};
