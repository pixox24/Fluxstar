import os from 'node:os';
import path from 'node:path';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import type { Core } from '@strapi/strapi';

type SeedCategory = {
  slug: string;
  name: string;
  shortLabel: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  descriptionLines: string[];
};

type SeedTag = {
  name: string;
  slug: string;
};

type SeedFeature = {
  title: string;
  description: string;
  value: string;
  scenario: string;
};

type SeedUseCase = {
  title: string;
  description: string;
};

type SeedFaqItem = {
  question: string;
  answer: string;
};

type SeedTool = {
  slug: string;
  title: string;
  tagline: string;
  excerpt: string;
  description: string[];
  targetUsers: string[];
  coreFeatures: SeedFeature[];
  useCases: SeedUseCase[];
  pros: string[];
  cons: string[];
  pricingText: string;
  pricingModel: string;
  platforms: string[];
  languages: string[];
  needLogin: boolean;
  faqItems: SeedFaqItem[];
  relatedToolSlugs: string[];
  categorySlug: string;
  tags: SeedTag[];
  coverImage: string;
  logoImage: string;
  screenshots: string[];
  websiteUrl: string;
  recommendationWeight: number;
  monthlyVisits: string;
  createdAt: string;
  updatedAt: string;
  isNew?: boolean;
};

type SeedContentFile = {
  categories: SeedCategory[];
  tools: SeedTool[];
};

type SeededDocument = {
  id: number;
  documentId: string;
  slug?: string;
};

type PricingModelValue = 'free' | 'freemium' | 'free_trial' | 'subscription' | 'usage_based' | 'application_only' | 'custom';

type UploadedMedia = {
  id: number;
  documentId: string;
  name: string;
  url: string;
};

const CATEGORY_UID = 'api::category.category';
const TAG_UID = 'api::tag.tag';
const TOOL_UID = 'api::tool.tool';
const FILE_UID = 'plugin::upload.file';
const SEED_STORE_NAME = 'ai-directory';
const SEED_STORE_KEY = 'initial-content-version';
const SEED_VERSION = '2026-04-17-v2';
const seedContentPath = path.join(process.cwd(), 'src', 'seed', 'initial-content.json');

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function detectExtension(mimeType: string) {
  if (mimeType.includes('png')) {
    return 'png';
  }

  if (mimeType.includes('webp')) {
    return 'webp';
  }

  if (mimeType.includes('svg')) {
    return 'svg';
  }

  if (mimeType.includes('gif')) {
    return 'gif';
  }

  return 'jpg';
}

function normalizePricingModel(value: string): PricingModelValue {
  const normalized = value.trim();

  const mapping: Record<string, PricingModelValue> = {
    免费: 'free',
    '免费 + 订阅': 'freemium',
    '试用 + 订阅': 'free_trial',
    订阅: 'subscription',
    按量计费: 'usage_based',
    '申请 / 额度制': 'application_only',
    定制: 'custom',
  };

  return mapping[normalized] ?? 'custom';
}

function buildTagDescription(tag: SeedTag) {
  return `导航站中与“${tag.name}”相关的工具标签。`;
}

function buildToolSeoTitle(tool: SeedTool) {
  return `${tool.title} 是什么？功能、适用场景与价格 | ${tool.title}`;
}

function buildToolSeoDescription(tool: SeedTool) {
  const audience = tool.targetUsers.slice(0, 3).join('、');
  return `${tool.title}：${tool.excerpt}${audience ? ` 适合 ${audience}。` : ''}`;
}

function buildPlaceholderSvg(title: string, kind: string) {
  const safeTitle = escapeXml(title);
  const safeKind = escapeXml(kind);

  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#08110a"/>
          <stop offset="50%" stop-color="#112418"/>
          <stop offset="100%" stop-color="#1f3b22"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#bg)"/>
      <circle cx="1330" cy="180" r="220" fill="rgba(127,238,100,0.18)"/>
      <circle cx="250" cy="740" r="260" fill="rgba(127,238,100,0.12)"/>
      <text x="120" y="380" fill="#f4f7f4" font-family="Arial, sans-serif" font-size="88" font-weight="700">${safeTitle}</text>
      <text x="124" y="468" fill="#7fee64" font-family="Arial, sans-serif" font-size="34" font-weight="600">${safeKind}</text>
      <text x="124" y="540" fill="#b6c5b8" font-family="Arial, sans-serif" font-size="28">AI Directory Seed Asset</text>
    </svg>`,
    'utf8',
  );
}

async function loadSeedContent() {
  const raw = await readFile(seedContentPath, 'utf8');
  return JSON.parse(raw) as SeedContentFile;
}

async function getSeedStore(strapi: Core.Strapi) {
  return strapi.store({
    type: 'core',
    name: SEED_STORE_NAME,
  });
}

async function getExistingDocumentBySlug(strapi: Core.Strapi, uid: string, slug: string) {
  return (await strapi.db.query(uid).findOne({
    where: { slug },
  })) as SeededDocument | null;
}

async function getExistingMediaByName(strapi: Core.Strapi, name: string) {
  return (await strapi.db.query(FILE_UID).findOne({
    where: { name },
  })) as UploadedMedia | null;
}

async function downloadRemoteAsset(remoteUrl: string, baseName: string, fallbackLabel: string) {
  try {
    const response = await fetch(remoteUrl);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType = response.headers.get('content-type') ?? 'image/jpeg';
    const extension = detectExtension(mimeType);
    const filename = `${baseName}.${extension}`;
    const filepath = path.join(os.tmpdir(), filename);

    await writeFile(filepath, buffer);

    return {
      filepath,
      originalFilename: filename,
      mimetype: mimeType,
      size: buffer.length,
    };
  } catch {
    const buffer = buildPlaceholderSvg(fallbackLabel, baseName);
    const filename = `${baseName}.svg`;
    const filepath = path.join(os.tmpdir(), filename);

    await writeFile(filepath, buffer);

    return {
      filepath,
      originalFilename: filename,
      mimetype: 'image/svg+xml',
      size: buffer.length,
    };
  }
}

async function uploadRemoteMedia(strapi: Core.Strapi, remoteUrl: string, name: string, altText: string) {
  const existing = await getExistingMediaByName(strapi, name);

  if (existing) {
    return existing;
  }

  const tempFile = await downloadRemoteAsset(remoteUrl, name, altText);

  try {
    const uploaded = (await strapi.plugin('upload').service('upload').upload({
      data: {
        fileInfo: {
          name,
          alternativeText: altText,
          caption: altText,
        },
      },
      files: {
        filepath: tempFile.filepath,
        originalFilename: tempFile.originalFilename,
        mimetype: tempFile.mimetype,
        size: tempFile.size,
      },
    })) as UploadedMedia[];

    return uploaded[0];
  } finally {
    await unlink(tempFile.filepath).catch(() => undefined);
  }
}

function buildSeedTags(tools: SeedTool[]) {
  const tags = new Map<string, SeedTag>();

  for (const tool of tools) {
    for (const tag of tool.tags) {
      if (!tags.has(tag.slug)) {
        tags.set(tag.slug, tag);
      }
    }
  }

  return Array.from(tags.values());
}

async function ensureCategory(strapi: Core.Strapi, category: SeedCategory, index: number) {
  const existing = await getExistingDocumentBySlug(strapi, CATEGORY_UID, category.slug);

  if (existing) {
    return existing;
  }

  return (await strapi.documents(CATEGORY_UID).create({
    status: 'published',
    data: {
      name: category.name,
      slug: category.slug,
      intro: category.intro,
      icon_name: category.shortLabel,
      sort_order: (index + 1) * 10,
      seo_title: category.seoTitle,
      seo_description: category.seoDescription,
      is_featured: index < 4,
    },
  })) as SeededDocument;
}

async function ensureTag(strapi: Core.Strapi, tag: SeedTag, index: number) {
  const existing = await getExistingDocumentBySlug(strapi, TAG_UID, tag.slug);

  if (existing) {
    return existing;
  }

  return (await strapi.documents(TAG_UID).create({
    status: 'published',
    data: {
      name: tag.name,
      slug: tag.slug,
      description: buildTagDescription(tag),
      tag_type: 'other',
      sort_order: (index + 1) * 10,
    },
  })) as SeededDocument;
}

async function uploadToolMedia(strapi: Core.Strapi, tool: SeedTool) {
  const cover = await uploadRemoteMedia(strapi, tool.coverImage, `seed-${tool.slug}-cover`, `${tool.title} 封面`);
  const logo = await uploadRemoteMedia(strapi, tool.logoImage, `seed-${tool.slug}-logo`, `${tool.title} Logo`);

  const screenshots: UploadedMedia[] = [];

  for (let index = 0; index < tool.screenshots.length; index += 1) {
    const screenshot = tool.screenshots[index];
    screenshots.push(
      await uploadRemoteMedia(strapi, screenshot, `seed-${tool.slug}-screenshot-${index + 1}`, `${tool.title} 截图 ${index + 1}`),
    );
  }

  return {
    coverId: cover.id,
    logoId: logo.id,
    screenshotIds: screenshots.map((item) => item.id),
  };
}

async function ensureTool(
  strapi: Core.Strapi,
  tool: SeedTool,
  categoriesBySlug: Map<string, SeededDocument>,
  tagsBySlug: Map<string, SeededDocument>,
) {
  const existing = await getExistingDocumentBySlug(strapi, TOOL_UID, tool.slug);

  if (existing) {
    return existing;
  }

  const category = categoriesBySlug.get(tool.categorySlug);

  if (!category) {
    throw new Error(`Missing seeded category for tool ${tool.slug}: ${tool.categorySlug}`);
  }

  const media = await uploadToolMedia(strapi, tool);

  return (await strapi.documents(TOOL_UID).create({
    status: 'published',
    data: {
      title: tool.title,
      slug: tool.slug,
      tagline: tool.tagline,
      excerpt: tool.excerpt,
      description: tool.description.join('\n\n'),
      official_url: tool.websiteUrl,
      cover: media.coverId,
      logo: media.logoId,
      screenshots: media.screenshotIds,
      target_users: tool.targetUsers.map((text) => ({ text })),
      core_features: tool.coreFeatures.map((feature) => ({
        title: feature.title,
        description: feature.description,
        use_value: feature.value,
        scenario: feature.scenario,
      })),
      use_cases: tool.useCases.map((useCase) => ({
        title: useCase.title,
        description: useCase.description,
      })),
      pros: tool.pros.map((text) => ({ text })),
      cons: tool.cons.map((text) => ({ text })),
      pricing_text: tool.pricingText,
      pricing_model: normalizePricingModel(tool.pricingModel),
      platforms: tool.platforms.map((text) => ({ text })),
      languages: tool.languages.map((text) => ({ text })),
      need_login: tool.needLogin,
      faq_items: tool.faqItems.map((item) => ({
        question: item.question,
        answer: item.answer,
      })),
      featured_score: tool.recommendationWeight,
      monthly_visits: tool.monthlyVisits,
      seo_title: buildToolSeoTitle(tool),
      seo_description: buildToolSeoDescription(tool),
      category: category.documentId,
      tags: tool.tags.map((tag) => tagsBySlug.get(tag.slug)?.documentId).filter(Boolean),
      related_tools: [],
    },
  })) as SeededDocument;
}

async function syncRelatedTools(strapi: Core.Strapi, tool: SeedTool, toolsBySlug: Map<string, SeededDocument>) {
  const current = toolsBySlug.get(tool.slug);

  if (!current) {
    return;
  }

  const relatedDocumentIds = tool.relatedToolSlugs
    .map((slug) => toolsBySlug.get(slug)?.documentId)
    .filter((value): value is string => Boolean(value));

  if (!relatedDocumentIds.length) {
    return;
  }

  await strapi.documents(TOOL_UID).update({
    documentId: current.documentId,
    status: 'published',
    data: {
      related_tools: relatedDocumentIds,
    },
  });
}

export async function seedInitialContent(strapi: Core.Strapi) {
  const store = await getSeedStore(strapi);
  const seededVersion = await store.get({ key: SEED_STORE_KEY });

  if (seededVersion === SEED_VERSION) {
    strapi.log.info('Initial content seed already applied. Skipping.');
    return;
  }

  const seedContent = await loadSeedContent();
  const seedTags = buildSeedTags(seedContent.tools);
  const categoriesBySlug = new Map<string, SeededDocument>();
  const tagsBySlug = new Map<string, SeededDocument>();
  const toolsBySlug = new Map<string, SeededDocument>();

  for (let index = 0; index < seedContent.categories.length; index += 1) {
    const category = seedContent.categories[index];
    categoriesBySlug.set(category.slug, await ensureCategory(strapi, category, index));
  }

  for (let index = 0; index < seedTags.length; index += 1) {
    const tag = seedTags[index];
    tagsBySlug.set(tag.slug, await ensureTag(strapi, tag, index));
  }

  for (const tool of seedContent.tools) {
    toolsBySlug.set(tool.slug, await ensureTool(strapi, tool, categoriesBySlug, tagsBySlug));
  }

  for (const tool of seedContent.tools) {
    await syncRelatedTools(strapi, tool, toolsBySlug);
  }

  await store.set({
    key: SEED_STORE_KEY,
    value: SEED_VERSION,
  });

  strapi.log.info(
    `Initial content seeded: ${seedContent.categories.length} categories, ${seedTags.length} tags, ${seedContent.tools.length} tools.`,
  );
}

