import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ToolCard } from '../components/home/ToolCard';
import { siteConfig, siteDescription, siteTitle } from '../config/site';
import { useContent } from '../lib/content';
import { buildAbsoluteUrl, createItemListJsonLd, type JsonLdEntry, usePageMeta } from '../lib/seo';

function getSortableDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '0000-00-00';
}

export function HomePage() {
  const { categories, getTools } = useContent();
  const recommendedTools = getTools();
  const latestTools = [...recommendedTools]
    .sort(
      (left, right) =>
        getSortableDate(right.createdAt).localeCompare(getSortableDate(left.createdAt)) ||
        right.recommendationWeight - left.recommendationWeight,
    )
    .slice(0, 6);
  const spotlightTool = recommendedTools[0];
  const homeJsonLd: JsonLdEntry[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteTitle,
      description: siteDescription,
      url: buildAbsoluteUrl('/'),
      inLanguage: 'zh-CN',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${buildAbsoluteUrl('/search')}?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  if (latestTools.length) {
    homeJsonLd.push(
      createItemListJsonLd(
        '首页最新收录 AI 工具',
        latestTools.map((tool) => ({
          name: tool.title,
          path: `/tool/${tool.slug}`,
        })),
      ),
    );
  }

  usePageMeta({
    title: '中文 AI 工具导航',
    description: siteDescription,
    canonical: '/',
    openGraph: {
      image: spotlightTool?.coverImage,
    },
    jsonLd: homeJsonLd,
  });

  return (
    <>
      <section className="mx-auto max-w-7xl px-8 py-12 md:py-20">
        <div className="flex flex-col items-center gap-12 lg:flex-row">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 lg:w-1/2"
            initial={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-secondary-container/50 bg-secondary-container/30 px-3 py-1">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary-container" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-secondary-container">本周精选导航</span>
            </div>

            <h1 className="font-headline text-5xl font-extrabold leading-[0.95] tracking-[-0.04em] text-on-surface md:text-7xl">
              {siteTitle}
              <br />
              <span className="text-primary-container">{siteConfig.tagline}</span>
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-on-surface-variant">
              从写作、绘图、视频到编程、研究与办公，围绕真实使用场景筛选工具，优先帮用户发现真正值得用的 AI 产品。
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link
                className="rounded-full bg-primary-container px-8 py-3 font-headline font-bold text-on-primary-container transition-all hover:shadow-[0_0_20px_rgba(127,238,100,0.3)]"
                to="/search?q=AI"
              >
                探索全部工具
              </Link>
              <Link
                className="rounded-full bg-surface-container-high px-8 py-3 font-headline font-bold text-on-surface transition-colors hover:bg-surface-container-highest"
                to="/coming-soon/about"
              >
                查看站点定位
              </Link>
            </div>
          </motion.div>

          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className="w-full lg:w-1/2"
            initial={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            {spotlightTool ? (
              <Link
                className="group relative block aspect-[16/10] overflow-hidden rounded-xl bg-surface-container-low"
                to={`/tool/${spotlightTool.slug}`}
              >
                <img
                  alt={spotlightTool.title}
                  className="h-full w-full object-cover opacity-70 grayscale transition-all duration-700 group-hover:opacity-100 group-hover:grayscale-0"
                  referrerPolicy="no-referrer"
                  src={spotlightTool.coverImage}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="rounded-xl border border-white/5 bg-surface/80 p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-primary-container">推荐工具</p>
                        <p className="text-lg font-headline font-bold">{spotlightTool.title}</p>
                        <p className="text-sm text-on-surface-variant">{spotlightTool.tagline}</p>
                      </div>
                      <ArrowUpRight className="h-6 w-6 text-primary-container" />
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="flex aspect-[16/10] items-end rounded-xl border border-dashed border-outline-variant/20 bg-surface-container-low p-6">
                <div className="rounded-xl border border-white/5 bg-surface/80 p-4 backdrop-blur-md">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-primary-container">内容准备中</p>
                  <p className="text-lg font-headline font-bold">后台工具内容尚未发布</p>
                  <p className="mt-2 text-sm text-on-surface-variant">
                    首页视觉已经就位，录入并发布工具后会自动替换这里的精选内容。
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-8 pb-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-2xl font-bold tracking-tight">高频分类</h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              第一版先把分类体系做稳，每个分类页都能独立承接搜索流量。
            </p>
          </div>
          <Link className="text-sm font-bold text-primary-container" to="/search?q=AI">
            查看全部
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              className="rounded-2xl border border-outline-variant/10 bg-surface-container-low p-5 transition-colors hover:bg-surface-container-high"
              to={`/category/${category.slug}`}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-outline-variant/20 bg-surface-container-highest">
                <category.icon className="h-6 w-6 text-primary-container" />
              </div>
              <h3 className="font-headline text-lg font-bold">{category.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">{category.intro}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-8 pb-20">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-headline text-2xl font-bold tracking-tight">最新收录</h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              按收录创建时间倒序展示最近发布的工具，头部推荐位继续单独使用推荐权重。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category.slug}
                className="rounded-full bg-surface-container-high px-4 py-1.5 text-xs font-bold text-on-surface-variant transition-colors hover:text-on-surface"
                to={`/category/${category.slug}`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
          {latestTools.length ? (
            latestTools.map((tool, index) => (
              <motion.div
                key={tool.slug}
                animate={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 20 }}
                transition={{ delay: index * 0.08, duration: 0.45 }}
              >
                <ToolCard tool={tool} />
              </motion.div>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-outline-variant/20 bg-surface-container-low p-10 text-center">
              <h3 className="font-headline text-2xl font-bold">工具内容待发布</h3>
              <p className="mt-3 text-on-surface-variant">CMS 发布首批工具后，这里会自动展示最新收录内容。</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
