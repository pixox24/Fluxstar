import { useEffect } from 'react';
import { siteConfig, siteDescription, siteTitle } from '../config/site';

export type JsonLdEntry = Record<string, unknown>;

type MetaOptions = {
  title: string;
  description: string;
  robots?: string;
  canonical?: string;
  openGraph?: {
    type?: string;
    image?: string;
  };
  jsonLd?: JsonLdEntry | JsonLdEntry[];
};

type BreadcrumbItem = {
  name: string;
  path: string;
};

type ItemListItem = {
  name: string;
  path: string;
};

const DEFAULT_ROBOTS = 'index,follow';
const DEFAULT_OG_TYPE = 'website';
const DEFAULT_SITE_URL = siteConfig.placeholderUrl;
const MANAGED_JSON_LD_ATTR = 'data-seo-managed';

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '');
}

function ensureLeadingSlash(value: string) {
  if (!value) {
    return '/';
  }

  return value.startsWith('/') ? value : `/${value}`;
}

function upsertMeta(attribute: 'name' | 'property', key: string, content?: string) {
  const selector = `meta[${attribute}="${key}"]`;
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;

  if (!content) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
}

function upsertLink(rel: string, href?: string) {
  let element = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;

  if (!href) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }

  element.setAttribute('href', href);
}

function clearManagedJsonLd() {
  document
    .querySelectorAll(`script[type="application/ld+json"][${MANAGED_JSON_LD_ATTR}="true"]`)
    .forEach((node) => node.remove());
}

function setJsonLd(jsonLd?: JsonLdEntry | JsonLdEntry[]) {
  clearManagedJsonLd();

  if (!jsonLd) {
    return;
  }

  const entries = Array.isArray(jsonLd) ? jsonLd : [jsonLd];

  entries.forEach((entry) => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute(MANAGED_JSON_LD_ATTR, 'true');
    script.text = JSON.stringify(entry);
    document.head.appendChild(script);
  });
}

export function getSiteUrl() {
  const envSiteUrl = import.meta.env.VITE_SITE_URL?.trim();

  if (envSiteUrl) {
    return trimTrailingSlash(envSiteUrl);
  }

  if (typeof window !== 'undefined' && window.location.origin) {
    return trimTrailingSlash(window.location.origin);
  }

  return DEFAULT_SITE_URL;
}

export function buildAbsoluteUrl(path = '/') {
  const siteUrl = `${getSiteUrl()}/`;
  const normalizedPath = path.startsWith('http://') || path.startsWith('https://') ? path : ensureLeadingSlash(path);

  return new URL(normalizedPath, siteUrl).toString();
}

export function createBreadcrumbJsonLd(items: BreadcrumbItem[]): JsonLdEntry {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path),
    })),
  };
}

export function createItemListJsonLd(name: string, items: ItemListItem[]): JsonLdEntry {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: buildAbsoluteUrl(item.path),
    })),
  };
}

export function usePageMeta({
  title,
  description,
  robots = DEFAULT_ROBOTS,
  canonical,
  openGraph,
  jsonLd,
}: MetaOptions) {
  const fullTitle = title === siteTitle ? title : `${title} | ${siteTitle}`;
  const canonicalUrl = buildAbsoluteUrl(canonical ?? '/');
  const ogType = openGraph?.type ?? DEFAULT_OG_TYPE;
  const ogImage = openGraph?.image;
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.documentElement.lang = siteConfig.locale;
    document.title = fullTitle;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'application-name', siteTitle);
    upsertMeta('name', 'apple-mobile-web-app-title', siteTitle);

    upsertMeta('property', 'og:site_name', siteTitle);
    upsertMeta('property', 'og:locale', 'zh_CN');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description || siteDescription);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImage);

    upsertMeta('name', 'twitter:card', ogImage ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description || siteDescription);
    upsertMeta('name', 'twitter:image', ogImage);

    upsertLink('canonical', canonicalUrl);
    setJsonLd(jsonLd);

    return () => {
      clearManagedJsonLd();
    };
  }, [canonicalUrl, description, fullTitle, jsonLdKey, ogImage, ogType, robots]);
}
