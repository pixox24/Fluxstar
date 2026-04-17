import { ArrowUpRight, Bookmark, MessageSquare, Sparkles } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ToolCard } from '../components/home/ToolCard';
import { toolLogos } from '../data/siteData';
import { useContent } from '../lib/content';
import { buildAbsoluteUrl, createBreadcrumbJsonLd, createItemListJsonLd, usePageMeta } from '../lib/seo';

export function ToolDetailPage() {
  const { slug = '' } = useParams();
  const { getCategoryBySlug, getRelatedTools, getToolBySlug, loading } = useContent();
  const tool = getToolBySlug(slug);
  const category = tool ? getCategoryBySlug(tool.categorySlug) : undefined;
  const relatedTools = tool ? getRelatedTools(tool.slug) : [];
  const Icon = tool ? toolLogos[tool.slug] : undefined;
  const canonicalPath = tool ? `/tool/${tool.slug}` : '/';
  const pageTitle = tool ? `${tool.title} 是什么？${category?.name ?? 'AI 工具'}功能、价格与官网入口` : '工具详情不存在';
  const pageDescription = tool
    ? `${tool.title}：${tool.excerpt}${tool.targetUsers.length ? ` 适合 ${tool.targetUsers.slice(0, 3).join('、')}。` : ''}价格模式：${tool.pricingModel}。`
    : '当前工具详情不存在。';

  const breadcrumbItems = [
    { name: '首页', path: '/' },
    ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
    ...(tool ? [{ name: tool.title, path: canonicalPath }] : []),
  ];

  const toolJsonLd = tool
    ? [
        createBreadcrumbJsonLd(breadcrumbItems),
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.title,
          description: tool.excerpt,
          url: buildAbsoluteUrl(canonicalPath),
          sameAs: [tool.websiteUrl],
          applicationCategory: category?.name ?? 'AI 工具',
          operatingSystem: tool.platforms.join(' / ') || 'Web',
          inLanguage: tool.languages,
          image: tool.coverImage,
          screenshot: tool.screenshots,
          featureList: tool.coreFeatures.map((feature) => `${feature.title}：${feature.description}`),
          keywords: tool.tags.map((tag) => tag.name).join(', '),
          datePublished: tool.createdAt,
          dateModified: tool.updatedAt,
          softwareRequirements: tool.needLogin ? '需要登录' : '无需登录',
          isAccessibleForFree: tool.pricingModel.includes('免费') || tool.pricingModel.includes('试用'),
          audience: tool.targetUsers.map((audienceType) => ({
            '@type': 'Audience',
            audienceType,
          })),
        },
        ...(tool.faqItems.length
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: tool.faqItems.map((item) => ({
                  '@type': 'Question',
                  name: item.question,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.answer,
                  },
                })),
              },
            ]
          : []),
        ...(relatedTools.length
          ? [
              createItemListJsonLd(
                `${tool.title} 相关工具`,
                relatedTools.map((relatedTool) => ({
                  name: relatedTool.title,
                  path: `/tool/${relatedTool.slug}`,
                })),
              ),
            ]
          : []),
      ]
    : undefined;

  usePageMeta({
    title: pageTitle,
    description: pageDescription,
    robots: tool ? 'index,follow' : 'noindex,nofollow',
    canonical: canonicalPath,
    openGraph: {
      type: 'article',
      image: tool?.coverImage,
    },
    jsonLd: toolJsonLd,
  });

  if (!tool) {
    if (loading) {
      return (
        <div className="mx-auto max-w-5xl px-8 py-16">
          <h1 className="font-headline text-3xl font-bold">工具加载中</h1>
          <p className="mt-4 text-on-surface-variant">正在同步详情页数据，请稍候。</p>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-5xl px-8 py-16">
        <h1 className="font-headline text-3xl font-bold">工具不存在</h1>
        <p className="mt-4 text-on-surface-variant">这个详情页还没有数据，你可以先返回首页或继续搜索。</p>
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

  return (
    <div className="mx-auto max-w-6xl px-8 py-12">
      <nav className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-widest text-on-surface-variant/60">
        <Link className="hover:text-primary-container" to="/">
          首页
        </Link>
        <span>&gt;</span>
        {category ? (
          <>
            <Link className="hover:text-primary-container" to={`/category/${category.slug}`}>
              {category.name}
            </Link>
            <span>&gt;</span>
          </>
        ) : null}
        <span className="text-on-surface">{tool.title}</span>
      </nav>

      <div className="mb-10 flex flex-col gap-8 md:flex-row md:items-start">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-3xl border border-outline-variant/20 bg-surface-container-highest shadow-xl">
          <img alt={`${tool.title} logo`} className="h-full w-full object-cover" referrerPolicy="no-referrer" src={tool.logoImage} />
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-4xl font-extrabold tracking-tight">{tool.title}</h1>
            {tool.isNew ? (
              <span className="rounded-full border border-primary-container/30 bg-primary-container/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary-container">
                新收录
              </span>
            ) : null}
          </div>
          <div className="mt-4 flex items-center gap-3">
            {Icon ? (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-outline-variant/20 bg-surface-container-low">
                <Icon className="h-5 w-5 text-primary-container" />
              </div>
            ) : null}
            <p className="text-xl text-on-surface-variant">{tool.tagline}</p>
          </div>
          {tool.targetUsers.length ? (
            <p className="mt-3 text-sm text-on-surface-variant">适合人群：{tool.targetUsers.join(' / ')}</p>
          ) : null}
          <p className="mt-4 max-w-4xl leading-relaxed text-on-surface-variant">{tool.excerpt}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {category ? (
              <Link className="rounded-full bg-surface-container-high px-3 py-1.5 text-xs font-bold text-on-surface" to={`/category/${category.slug}`}>
                {category.name}
              </Link>
            ) : null}
            {tool.tags.map((tag) => (
              <span
                key={tag.slug}
                className="rounded-full bg-surface-container-high px-3 py-1.5 text-xs font-bold text-on-surface-variant"
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-12 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-3xl border border-outline-variant/10 bg-surface-container-low p-6">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-primary-container">价格状态</p>
              <p className="text-sm text-on-surface-variant">{tool.pricingModel}</p>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-primary-container">支持平台</p>
              <p className="text-sm text-on-surface-variant">{tool.platforms.join(' / ')}</p>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-primary-container">语言支持</p>
              <p className="text-sm text-on-surface-variant">{tool.languages.join(' / ')}</p>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-primary-container">是否需要登录</p>
              <p className="text-sm text-on-surface-variant">{tool.needLogin ? '需要登录' : '无需登录'}</p>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-primary-container">收录时间</p>
              <p className="text-sm text-on-surface-variant">{tool.createdAt}</p>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-primary-container">最近更新</p>
              <p className="text-sm text-on-surface-variant">{tool.updatedAt}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <a
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-container px-6 py-4 font-headline font-extrabold text-on-primary-container transition-all hover:shadow-[0_0_30px_rgba(127,238,100,0.4)]"
            href={tool.websiteUrl}
            rel="noreferrer"
            target="_blank"
          >
            <ArrowUpRight className="h-5 w-5" />
            访问官网
          </a>
          {category ? (
            <Link
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-surface-container-high px-6 py-4 font-headline font-bold text-on-surface transition-colors hover:bg-surface-container-highest"
              to={`/category/${category.slug}`}
            >
              <Sparkles className="h-5 w-5" />
              查看同类工具
            </Link>
          ) : null}
          <Link
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-surface-container-high px-6 py-4 font-headline font-bold text-on-surface transition-colors hover:bg-surface-container-highest"
            to="/coming-soon/favorites"
          >
            <Bookmark className="h-5 w-5" />
            收藏占位
          </Link>
          <Link
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-surface-container-high px-6 py-4 font-headline font-bold text-on-surface transition-colors hover:bg-surface-container-highest"
            to="/coming-soon/support"
          >
            <MessageSquare className="h-5 w-5" />
            问题反馈占位
          </Link>
        </div>
      </div>

      <div className="mb-16 aspect-[16/9] overflow-hidden rounded-3xl border border-outline-variant/10 bg-surface-container-low">
        <img alt={tool.title} className="h-full w-full object-cover opacity-85" referrerPolicy="no-referrer" src={tool.coverImage} />
      </div>

      <div className="space-y-16">
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-headline text-2xl font-black text-primary-container/50">01</span>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight">产品介绍</h2>
          </div>
          <div className="space-y-4 pl-12 leading-relaxed text-on-surface-variant">
            {tool.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-headline text-2xl font-black text-primary-container/50">02</span>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight">核心功能</h2>
          </div>
          <div className="space-y-8 pl-12">
            {tool.coreFeatures.map((feature) => (
              <div key={feature.title}>
                <h3 className="mb-2 flex items-center gap-2 text-lg font-bold text-on-surface">
                  <Sparkles className="h-4 w-4 text-primary-container" />
                  {feature.title}
                </h3>
                <p className="leading-relaxed text-on-surface-variant">{feature.description}</p>
                <p className="mt-2 text-sm text-on-surface-variant">
                  <strong className="text-on-surface">使用价值：</strong>
                  {feature.value}
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  <strong className="text-on-surface">适合场景：</strong>
                  {feature.scenario}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-headline text-2xl font-black text-primary-container/50">03</span>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight">使用场景</h2>
          </div>
          <div className="pl-12">
            <ul className="space-y-3 leading-relaxed text-on-surface-variant">
              {tool.useCases.map((useCase) => (
                <li key={useCase.title} className="flex gap-3">
                  <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-container" />
                  <span>
                    <strong className="text-on-surface">{useCase.title}：</strong>
                    {useCase.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-headline text-2xl font-black text-primary-container/50">04</span>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight">优点与限制</h2>
          </div>
          <div className="grid gap-8 pl-12 md:grid-cols-2">
            <div className="rounded-2xl border border-outline-variant/10 bg-surface-container-low p-6">
              <h3 className="mb-4 text-lg font-bold text-on-surface">优点</h3>
              <ul className="space-y-2 text-sm leading-relaxed text-on-surface-variant">
                {tool.pros.map((pro) => (
                  <li key={pro}>- {pro}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-outline-variant/10 bg-surface-container-low p-6">
              <h3 className="mb-4 text-lg font-bold text-on-surface">限制</h3>
              <ul className="space-y-2 text-sm leading-relaxed text-on-surface-variant">
                {tool.cons.map((con) => (
                  <li key={con}>- {con}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-headline text-2xl font-black text-primary-container/50">05</span>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight">价格与门槛</h2>
          </div>
          <div className="pl-12">
            <p className="mb-5 max-w-3xl leading-relaxed text-on-surface-variant">{tool.pricingText}</p>
            <div className="flex flex-wrap gap-4">
              <span className="rounded-xl border border-outline-variant/10 bg-surface-container-low px-4 py-2 text-on-surface-variant">
                <strong className="text-on-surface">价格模式：</strong>
                {tool.pricingModel}
              </span>
              <span className="rounded-xl border border-outline-variant/10 bg-surface-container-low px-4 py-2 text-on-surface-variant">
                <strong className="text-on-surface">支持平台：</strong>
                {tool.platforms.join(' / ')}
              </span>
              <span className="rounded-xl border border-outline-variant/10 bg-surface-container-low px-4 py-2 text-on-surface-variant">
                <strong className="text-on-surface">支持语言：</strong>
                {tool.languages.join(' / ')}
              </span>
              <span className="rounded-xl border border-outline-variant/10 bg-surface-container-low px-4 py-2 text-on-surface-variant">
                <strong className="text-on-surface">登录要求：</strong>
                {tool.needLogin ? '需要登录' : '无需登录'}
              </span>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-headline text-2xl font-black text-primary-container/50">06</span>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight">常见问题</h2>
          </div>
          <div className="space-y-4 pl-12">
            {tool.faqItems.map((item) => (
              <div key={item.question} className="rounded-2xl border border-outline-variant/5 bg-surface-container-lowest p-6">
                <h3 className="mb-2 text-base font-bold text-on-surface">{item.question}</h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-headline text-2xl font-black text-primary-container/50">07</span>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight">相关工具</h2>
          </div>
          {relatedTools.length ? (
            <div className="grid gap-6 pl-12 md:grid-cols-2 xl:grid-cols-3">
              {relatedTools.map((relatedTool) => (
                <div key={relatedTool.slug}>
                  <ToolCard tool={relatedTool} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-outline-variant/20 bg-surface-container-low p-10 text-center">
              <h3 className="font-headline text-2xl font-bold">同类工具补充中</h3>
              <p className="mt-3 text-on-surface-variant">录入更多工具后，这里会自动补齐同类与相近场景推荐。</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
