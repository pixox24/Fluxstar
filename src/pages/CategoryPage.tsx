import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ToolCard } from '../components/home/ToolCard';
import { siteTitle } from '../config/site';
import { useContent } from '../lib/content';
import { buildAbsoluteUrl, createBreadcrumbJsonLd, createItemListJsonLd, usePageMeta } from '../lib/seo';

export function CategoryPage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { getCategoryBySlug, getToolsByCategory, loading } = useContent();
  const category = getCategoryBySlug(slug);
  const tools = getToolsByCategory(slug);

  const selectedTag = searchParams.get('tag') ?? 'all';
  const selectedPlatform = searchParams.get('platform') ?? 'all';
  const selectedPricing = searchParams.get('pricing') ?? 'all';
  const sort = searchParams.get('sort') ?? 'featured';
  const hasActiveFilters =
    selectedTag !== 'all' || selectedPlatform !== 'all' || selectedPricing !== 'all' || sort !== 'featured';

  const tagOptions = useMemo(() => {
    const tagMap = new Map<string, { name: string; slug: string }>();

    tools.forEach((tool) => {
      tool.tags.forEach((tag) => {
        if (!tagMap.has(tag.slug)) {
          tagMap.set(tag.slug, tag);
        }
      });
    });

    return Array.from(tagMap.values());
  }, [tools]);

  const platformOptions = useMemo(() => Array.from(new Set(tools.flatMap((tool) => tool.platforms))), [tools]);
  const pricingOptions = useMemo(() => Array.from(new Set(tools.map((tool) => tool.pricingModel))), [tools]);

  const filteredTools = useMemo(() => {
    const nextTools = tools.filter((tool) => {
      const tagMatch = selectedTag === 'all' || tool.tags.some((tag) => tag.slug === selectedTag);
      const platformMatch = selectedPlatform === 'all' || tool.platforms.includes(selectedPlatform);
      const pricingMatch = selectedPricing === 'all' || tool.pricingModel === selectedPricing;
      return tagMatch && platformMatch && pricingMatch;
    });

    if (sort === 'latest') {
      return [...nextTools].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    }

    if (sort === 'name') {
      return [...nextTools].sort((left, right) => left.title.localeCompare(right.title));
    }

    return [...nextTools].sort((left, right) => right.recommendationWeight - left.recommendationWeight);
  }, [selectedPlatform, selectedPricing, selectedTag, sort, tools]);

  const sortLabel = sort === 'latest' ? '最近更新' : sort === 'name' ? '名称排序' : '推荐优先';
  const canonicalPath = category ? `/category/${category.slug}` : '/';
  const categoryJsonLd = category
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: category.seoTitle,
          description: category.seoDescription,
          url: buildAbsoluteUrl(canonicalPath),
          inLanguage: 'zh-CN',
          isPartOf: {
            '@type': 'WebSite',
            name: siteTitle,
            url: buildAbsoluteUrl('/'),
          },
        },
        createBreadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: category.name, path: canonicalPath },
        ]),
        createItemListJsonLd(
          `${category.name} 工具列表`,
          tools.map((tool) => ({
            name: tool.title,
            path: `/tool/${tool.slug}`,
          })),
        ),
      ]
    : undefined;

  usePageMeta({
    title: category?.seoTitle ?? '分类未找到',
    description: category?.seoDescription ?? '未找到对应分类内容。',
    robots: category ? (hasActiveFilters ? 'noindex,follow' : 'index,follow') : 'noindex,nofollow',
    canonical: canonicalPath,
    jsonLd: categoryJsonLd,
  });

  if (!category) {
    if (loading) {
      return (
        <div className="mx-auto max-w-5xl px-8 py-16">
          <h1 className="font-headline text-3xl font-bold">分类加载中</h1>
          <p className="mt-4 text-on-surface-variant">正在同步分类与工具数据，请稍候。</p>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-5xl px-8 py-16">
        <h1 className="font-headline text-3xl font-bold">分类不存在</h1>
        <p className="mt-4 text-on-surface-variant">当前分类还没有准备好，你可以先回首页或使用搜索。</p>
        <div className="mt-8 flex gap-4">
          <Link className="rounded-full bg-primary-container px-6 py-3 font-bold text-on-primary-container" to="/">
            返回首页
          </Link>
          <Link className="rounded-full bg-surface-container-high px-6 py-3 font-bold text-on-surface" to="/search?q=AI">
            去搜索页
          </Link>
        </div>
      </div>
    );
  }

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);

    if (value === 'all' || (key === 'sort' && value === 'featured')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-[1600px] px-8 py-12">
      <nav className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-widest text-on-surface-variant/60">
        <Link className="hover:text-primary-container" to="/">
          首页
        </Link>
        <span>&gt;</span>
        <span>分类</span>
        <span>&gt;</span>
        <span className="text-on-surface">{category.name}</span>
      </nav>

      <div className="mb-10 max-w-4xl">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-outline-variant/20 bg-surface-container-highest">
          <category.icon className="h-7 w-7 text-primary-container" />
        </div>
        <h1 className="font-headline text-4xl font-extrabold tracking-tight">{category.name}</h1>
        <p className="mt-3 text-lg text-on-surface-variant">{category.intro}</p>
        <div className="mt-5 space-y-2 text-sm leading-relaxed text-on-surface-variant">
          {category.descriptionLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-6 rounded-2xl border border-outline-variant/10 bg-surface-container-low p-5">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary-container">标签筛选</p>
            <div className="flex flex-wrap gap-2">
              <button
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                  selectedTag === 'all' ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-high text-on-surface-variant'
                }`}
                onClick={() => updateFilter('tag', 'all')}
                type="button"
              >
                全部
              </button>
              {tagOptions.map((tag) => (
                <button
                  key={tag.slug}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    selectedTag === tag.slug ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-high text-on-surface-variant'
                  }`}
                  onClick={() => updateFilter('tag', tag.slug)}
                  type="button"
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary-container">平台</p>
            <select
              className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-high px-3 py-2 text-sm text-on-surface outline-none"
              onChange={(event) => updateFilter('platform', event.target.value)}
              value={selectedPlatform}
            >
              <option value="all">全部平台</option>
              {platformOptions.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary-container">价格模式</p>
            <select
              className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-high px-3 py-2 text-sm text-on-surface outline-none"
              onChange={(event) => updateFilter('pricing', event.target.value)}
              value={selectedPricing}
            >
              <option value="all">全部价格</option>
              {pricingOptions.map((pricing) => (
                <option key={pricing} value={pricing}>
                  {pricing}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary-container">排序</p>
            <select
              className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-high px-3 py-2 text-sm text-on-surface outline-none"
              onChange={(event) => updateFilter('sort', event.target.value)}
              value={sort}
            >
              <option value="featured">推荐优先</option>
              <option value="latest">最近更新</option>
              <option value="name">名称排序</option>
            </select>
          </div>
        </aside>

        <section>
          <div className="mb-6">
            <h2 className="font-headline text-2xl font-bold">分类内工具</h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              共 {filteredTools.length} 个结果，当前按 {sortLabel} 展示。
            </p>
          </div>

          {filteredTools.length ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredTools.map((tool) => (
                <div key={tool.slug}>
                  <ToolCard tool={tool} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-outline-variant/20 bg-surface-container-low p-10 text-center">
              <h3 className="font-headline text-2xl font-bold">当前筛选条件没有结果</h3>
              <p className="mt-3 text-on-surface-variant">可以放宽标签、平台或价格条件，或者回到搜索页重新查找。</p>
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <button
                  className="rounded-full bg-primary-container px-6 py-3 font-bold text-on-primary-container"
                  onClick={() => setSearchParams(new URLSearchParams())}
                  type="button"
                >
                  清空筛选
                </button>
                <Link className="rounded-full bg-surface-container-high px-6 py-3 font-bold text-on-surface" to="/search?q=AI">
                  去搜索页
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

