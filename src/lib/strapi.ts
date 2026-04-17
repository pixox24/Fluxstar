const DEFAULT_STRAPI_URL = 'http://127.0.0.1:1337';
const envStrapiUrl = import.meta.env.VITE_STRAPI_URL?.trim() ?? '';

export const isStrapiConfigured = Boolean(envStrapiUrl);
export const strapiBaseUrl = (envStrapiUrl || DEFAULT_STRAPI_URL).replace(/\/$/, '');

export function resolveStrapiAssetUrl(url?: string | null) {
  if (!url) {
    return '';
  }

  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }

  return `${strapiBaseUrl}${url.startsWith('/') ? url : `/${url}`}`;
}

export async function fetchStrapiJson<T>(path: string) {
  if (!isStrapiConfigured) {
    throw new Error('Strapi URL is not configured.');
  }

  const response = await fetch(`${strapiBaseUrl}${path}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Strapi request failed: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}
