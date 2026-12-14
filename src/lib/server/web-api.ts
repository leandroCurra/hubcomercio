import { env } from '$env/dynamic/private';

const base = (env.API_BASE_URL ?? '').trim().replace(/\/+$/, '') || 'https://api.corestore.com.ar';
export const apiBase = base.endsWith('/api/web') ? base : base.endsWith('/api') ? `${base}/web` : `${base}/api/web`;

export function webUrl(slug: string, path: string): string {
	return `${apiBase}/${encodeURIComponent(slug)}/${path}`;
}

export const webHeaders = {
	Accept: 'application/json',
	Origin: 'http://localhost:5173',
	'ngrok-skip-browser-warning': 'true'
};
