import { Sparkles } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { categories as fallbackCategories, tools as fallbackTools } from '../data/siteData';
import { fetchStrapiJson, isStrapiConfigured, resolveStrapiAssetUrl } from './strapi';
import type { Category, CoreFeature, FaqItem, Tag, Tool, UseCase } from '../types/content';

type ContentSource = 'fallback' | 'strapi';

type ContentContextValue = {
  categories: Category[];
  tools: Tool[];
  source: ContentSource;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getCategories: () => Category[];
  getCategoryBySlug: (slug: string) => Category | undefined;
  getTools: () => Tool[];
  getToolBySlug: (slug: string) => Tool | undefined;
  getToolsByCategory: (slug: string) => Tool[];
  searchTools: (query: string) => Tool[];
  getRelatedTools: (slug: string) => Tool[];
};

type ContentState = Pick<ContentContextValue, 'categories' | 'tools' | 'source' | 'loading' | 'error'>;

type StrapiListResponse<T> = {
  data?: T[];
  meta?: unknown;
};

const ContentContext = createContext<ContentContextValue | null>(null);

const fallbackCategoryMap = new Map(fallbackCategories.map((category) => [category.slug, category]));
const fallbackToolMap = new Map(fallbackTools.map((tool) => [tool.slug, tool]));

const DEFAULT_STATE: ContentState = {
  categories: fallbackCategories,
  tools: [...fallbackTools].sort((left, right) => right.recommendationWeight - left.recommendationWeight),
  source: 'fallback',
  loading: true,
  error: null,
};

function unwrapEntry<T>(entry: T) {
  if (!entry || typeof entry !== 'object') {
    return entry;
  }

  if ('attributes' in (entry as Record<string, unknown>)) {
    const value = entry as Record<string, unknown> & { attributes: Record<string, unknown> };
    return {
      id: value.id,
      documentId: value.documentId ?? value.attributes.documentId,
      ...value.attributes,
    };
  }

  return entry;
}

function unwrapRelation<T>(value: unknown): T | T[] | null {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => unwrapEntry(entry) as T);
  }

  if (typeof value === 'object' && value !== null && 'data' in (value as Record<string, unknown>)) {
    const data = (value as { data?: unknown }).data;

    if (!data) {
      return null;
    }

    if (Array.isArray(data)) {
      return data.map((entry) => unwrapEntry(entry) as T);
    }

    return unwrapEntry(data) as T;
  }

  return unwrapEntry(value as T) as T;
}

function unwrapCollection<T>(payload: StrapiListResponse<T>) {
  return Array.isArray(payload.data) ? payload.data.map((entry) => unwrapEntry(entry) as T) : [];
}

function uniqueStrings(values: Array<string | undefined | null>) {
  return Array.from(new Set(values.map((value) => value?.trim()).filter(Boolean) as string[]));
}

function formatDate(value?: string | null, fallback = '待更新') {
  if (!value) {
    return fallback;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return fallback;
  }

  return parsed.toISOString().slice(0, 10);
}

function toParagraphs(value?: string | null, fallback: string[] = []) {
  if (!value) {
    return fallback;
  }

  if (typeof document !== 'undefined') {
    const container = document.createElement('div');
    container.innerHTML = value;

    const richParagraphs = Array.from(container.querySelectorAll('p, li'))
      .map((node) => node.textContent?.trim() ?? '')
      .filter(Boolean);

    if (richParagraphs.length) {
      return richParagraphs;
    }

    const plainText = container.textContent?.trim() ?? '';

    if (plainText) {
      return plainText
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean);
    }
  }

  return value
    .replace(/<[^>]+>/g, '\n')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function getMediaUrl(media: unknown, fallback = '') {
  const item = unwrapRelation<Record<string, unknown>>(media);
  const entry = Array.isArray(item) ? item[0] : item;
  return resolveStrapiAssetUrl((entry?.url as string | undefined) ?? fallback) || fallback;
}

function getMediaUrls(media: unknown, fallback: string[] = []) {
  const item = unwrapRelation<Record<string, unknown>>(media);
  const entries = Array.isArray(item) ? item : item ? [item] : [];
  const urls = entries
    .map((entry) => resolveStrapiAssetUrl(entry?.url as string | undefined))
    .filter(Boolean) as string[];

  return urls.length ? urls : fallback;
}

function mapTextItems(field: unknown, fallback: string[] = []) {
  const entries = unwrapRelation<Record<string, unknown>>(field);
  const items = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const values = uniqueStrings(items.map((item) => (item?.text as string | undefined) ?? (item?.name as string | undefined)));
  return values.length ? values : fallback;
}

function mapFeatures(field: unknown, fallback: CoreFeature[] = []) {
  const entries = unwrapRelation<Record<string, unknown>>(field);
  const items = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const values = items
    .map((item) => ({
      title: (item?.title as string | undefined)?.trim() ?? '',
      description: (item?.description as string | undefined)?.trim() ?? '',
      value: ((item?.use_value as string | undefined) ?? (item?.value as string | undefined) ?? '').trim(),
      scenario: (item?.scenario as string | undefined)?.trim() ?? '',
    }))
    .filter((item) => item.title && item.description);

  return values.length ? values : fallback;
}

function mapUseCases(field: unknown, fallback: UseCase[] = []) {
  const entries = unwrapRelation<Record<string, unknown>>(field);
  const items = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const values = items
    .map((item) => ({
      title: (item?.title as string | undefined)?.trim() ?? '',
      description: (item?.description as string | undefined)?.trim() ?? '',
    }))
    .filter((item) => item.title && item.description);

  return values.length ? values : fallback;
}

function mapFaqItems(field: unknown, fallback: FaqItem[] = []) {
  const entries = unwrapRelation<Record<string, unknown>>(field);
  const items = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const values = items
    .map((item) => ({
      question: (item?.question as string | undefined)?.trim() ?? '',
      answer: (item?.answer as string | undefined)?.trim() ?? '',
    }))
    .filter((item) => item.question && item.answer);

  return values.length ? values : fallback;
}

function mapTags(field: unknown, fallback: Tag[] = []) {
  const entries = unwrapRelation<Record<string, unknown>>(field);
  const items = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const values = items
    .map((item) => ({
      name: (item?.name as string | undefined)?.trim() ?? '',
      slug: (item?.slug as string | undefined)?.trim() ?? '',
    }))
    .filter((item) => item.name && item.slug);

  return values.length ? values : fallback;
}

function mapPricingModel(value?: string | null, fallback = '待定') {
  if (!value) {
    return fallback;
  }

  const pricingModelLabels: Record<string, string> = {
    free: '免费',
    freemium: '免费 + 订阅',
    free_trial: '试用 + 订阅',
    subscription: '订阅',
    usage_based: '按量计费',
    application_only: '申请 / 额度制',
    custom: '定制',
  };

  return pricingModelLabels[value] ?? value;
}

function mapCategory(entry: Record<string, unknown>): Category {
  const slug = ((entry.slug as string | undefined) ?? '').trim();
  const fallback = fallbackCategoryMap.get(slug);
  const name = ((entry.name as string | undefined) ?? fallback?.name ?? slug).trim();
  const intro = ((entry.intro as string | undefined) ?? fallback?.intro ?? '').trim();
  const seoTitle = ((entry.seo_title as string | undefined) ?? fallback?.seoTitle ?? `${name}导航`).trim();
  const seoDescription = ((entry.seo_description as string | undefined) ?? fallback?.seoDescription ?? intro).trim();

  return {
    slug,
    name,
    shortLabel: fallback?.shortLabel ?? (name.replace(/^AI\s*/i, '').slice(0, 2) || name.slice(0, 2)),
    intro,
    seoTitle,
    seoDescription,
    descriptionLines: uniqueStrings([intro, seoDescription, ...(fallback?.descriptionLines ?? [])]).slice(0, 3),
    icon: fallback?.icon ?? Sparkles,
  };
}

function mapTool(entry: Record<string, unknown>): Tool {
  const slug = ((entry.slug as string | undefined) ?? '').trim();
  const fallback = fallbackToolMap.get(slug);
  const category = unwrapRelation<Record<string, unknown>>(entry.category);
  const relatedTools = unwrapRelation<Record<string, unknown>>(entry.related_tools);
  const relatedItems = Array.isArray(relatedTools) ? relatedTools : relatedTools ? [relatedTools] : [];
  const fallbackCover = fallback?.coverImage ?? fallback?.logoImage ?? '';
  const coverImage = getMediaUrl(entry.cover, fallbackCover);
  const logoImage = getMediaUrl(entry.logo, fallback?.logoImage ?? coverImage);
  const screenshots = getMediaUrls(entry.screenshots, fallback?.screenshots ?? [coverImage].filter(Boolean));

  return {
    slug,
    title: ((entry.title as string | undefined) ?? fallback?.title ?? slug).trim(),
    tagline: ((entry.tagline as string | undefined) ?? fallback?.tagline ?? '').trim(),
    excerpt: ((entry.excerpt as string | undefined) ?? fallback?.excerpt ?? '').trim(),
    description: toParagraphs(entry.description as string | undefined, fallback?.description ?? []),
    targetUsers: mapTextItems(entry.target_users, fallback?.targetUsers ?? []),
    coreFeatures: mapFeatures(entry.core_features, fallback?.coreFeatures ?? []),
    useCases: mapUseCases(entry.use_cases, fallback?.useCases ?? []),
    pros: mapTextItems(entry.pros, fallback?.pros ?? []),
    cons: mapTextItems(entry.cons, fallback?.cons ?? []),
    pricingText: ((entry.pricing_text as string | undefined) ?? fallback?.pricingText ?? '').trim(),
    pricingModel: mapPricingModel((entry.pricing_model as string | undefined) ?? fallback?.pricingModel, fallback?.pricingModel),
    platforms: mapTextItems(entry.platforms, fallback?.platforms ?? []),
    languages: mapTextItems(entry.languages, fallback?.languages ?? []),
    needLogin: typeof entry.need_login === 'boolean' ? entry.need_login : (fallback?.needLogin ?? true),
    faqItems: mapFaqItems(entry.faq_items, fallback?.faqItems ?? []),
    relatedToolSlugs:
      uniqueStrings(relatedItems.map((item) => item?.slug as string | undefined)).length > 0
        ? uniqueStrings(relatedItems.map((item) => item?.slug as string | undefined))
        : (fallback?.relatedToolSlugs ?? []),
    categorySlug: ((category as Record<string, unknown> | null)?.slug as string | undefined) ?? fallback?.categorySlug ?? '',
    tags: mapTags(entry.tags, fallback?.tags ?? []),
    coverImage,
    logoImage,
    screenshots,
    websiteUrl: ((entry.official_url as string | undefined) ?? fallback?.websiteUrl ?? '#').trim(),
    recommendationWeight: Number((entry.featured_score as number | string | undefined) ?? fallback?.recommendationWeight ?? 0),
    monthlyVisits: ((entry.monthly_visits as string | undefined) ?? fallback?.monthlyVisits ?? '待更新').trim(),
    createdAt: formatDate(
      (entry.createdAt as string | undefined) ?? (entry.created_at as string | undefined) ?? fallback?.createdAt,
      fallback?.createdAt,
    ),
    updatedAt: formatDate(
      (entry.updatedAt as string | undefined) ?? (entry.updated_at as string | undefined) ?? fallback?.updatedAt,
      fallback?.updatedAt,
    ),
    isNew: fallback?.isNew,
  };
}

async function loadFromStrapi() {
  if (!isStrapiConfigured) {
    return {
      ...DEFAULT_STATE,
      loading: false,
      source: 'fallback' as const,
      error: null,
    };
  }

  const [categoryPayload, toolPayload] = await Promise.all([
    fetchStrapiJson<StrapiListResponse<Record<string, unknown>>>(
      '/api/categories?pagination[pageSize]=100&sort[0]=sort_order:asc',
    ),
    fetchStrapiJson<StrapiListResponse<Record<string, unknown>>>(
      '/api/tools?pagination[pageSize]=100&sort[0]=featured_score:desc&sort[1]=updatedAt:desc&populate=*',
    ),
  ]);

  const categories = unwrapCollection(categoryPayload)
    .map((entry) => mapCategory(entry as Record<string, unknown>));
  const tools = unwrapCollection(toolPayload)
    .map((entry) => mapTool(entry as Record<string, unknown>))
    .sort((left, right) => right.recommendationWeight - left.recommendationWeight);

  if (!categories.length || !tools.length) {
    return {
      ...DEFAULT_STATE,
      loading: false,
      source: 'fallback' as const,
      error: null,
    };
  }

  return {
    categories,
    tools,
    source: 'strapi' as const,
    loading: false,
    error: null,
  };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ContentState>(DEFAULT_STATE);

  const refresh = async () => {
    try {
      const nextState = await loadFromStrapi();
      setState(nextState);
    } catch (error) {
      setState({
        ...DEFAULT_STATE,
        loading: false,
        error: error instanceof Error ? error.message : '内容加载失败',
      });
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const value = useMemo<ContentContextValue>(() => {
    const getCategories = () => state.categories;
    const getCategoryBySlug = (slug: string) => state.categories.find((category) => category.slug === slug);
    const getTools = () => [...state.tools].sort((left, right) => right.recommendationWeight - left.recommendationWeight);
    const getToolBySlug = (slug: string) => state.tools.find((tool) => tool.slug === slug);
    const getToolsByCategory = (slug: string) => getTools().filter((tool) => tool.categorySlug === slug);
    const searchTools = (query: string) => {
      const normalized = query.trim().toLowerCase();

      if (!normalized) {
        return [];
      }

      return getTools().filter((tool) => {
        const haystack = [
          tool.title,
          tool.tagline,
          tool.excerpt,
          ...tool.description,
          ...tool.targetUsers,
          ...tool.tags.map((tag) => tag.name),
        ]
          .join(' ')
          .toLowerCase();

        return haystack.includes(normalized);
      });
    };
    const getRelatedTools = (slug: string) => {
      const current = getToolBySlug(slug);

      if (!current) {
        return [];
      }

      const explicit = current.relatedToolSlugs
        .map((relatedSlug) => getToolBySlug(relatedSlug))
        .filter((tool): tool is Tool => Boolean(tool));

      if (explicit.length >= 3) {
        return explicit;
      }

      const fallback = getTools()
        .filter(
          (tool) =>
            tool.slug !== current.slug &&
            (tool.categorySlug === current.categorySlug ||
              tool.tags.some((tag) => current.tags.find((currentTag) => currentTag.slug === tag.slug))),
        )
        .slice(0, 3 - explicit.length);

      return [...explicit, ...fallback];
    };

    return {
      ...state,
      refresh,
      getCategories,
      getCategoryBySlug,
      getTools,
      getToolBySlug,
      getToolsByCategory,
      searchTools,
      getRelatedTools,
    };
  }, [state]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const context = useContext(ContentContext);

  if (!context) {
    throw new Error('useContent must be used within ContentProvider');
  }

  return context;
}

