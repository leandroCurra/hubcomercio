import { redirect, type Handle } from '@sveltejs/kit';

const ROOT_DOMAIN = 'corestore.com.ar';
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1']);

function getSubdomain(hostname: string): string | null {
	const normalizedHostname = hostname.toLowerCase().replace(/\.$/, '');

	if (LOCAL_HOSTS.has(normalizedHostname)) {
		return null;
	}

	if (normalizedHostname.endsWith('.localhost')) {
		const subdomain = normalizedHostname.slice(0, -'.localhost'.length);

		if (subdomain && !subdomain.includes('.')) {
			return subdomain;
		}

		redirect(302, 'https://corestore.com.ar/');
	}

	if (normalizedHostname === ROOT_DOMAIN || normalizedHostname === `www.${ROOT_DOMAIN}`) {
		return null;
	}

	const domainSuffix = `.${ROOT_DOMAIN}`;

	if (!normalizedHostname.endsWith(domainSuffix)) {
		redirect(302, 'https://corestore.com.ar/');
	}

	const subdomain = normalizedHostname.slice(0, -domainSuffix.length);

	if (!subdomain || subdomain.includes('.')) {
		redirect(302, 'https://corestore.com.ar/');
	}

	return subdomain;
}

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.subdomain = getSubdomain(event.url.hostname);

	return resolve(event);
};
