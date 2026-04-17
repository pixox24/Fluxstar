import { Search } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ToolCard } from '../components/home/ToolCard';
import { useContent } from '../lib/content';
import { usePageMeta } from '../lib/seo';

export function SearchPage() {
  const { categories, searchTools } = useContent();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const [input, setInput] = useState(query);

  useEffect(() => {
    setInput(query);
  }, [query]);

  const results = useMemo(() => searchTools(query), [query]);

  usePageMeta({
    title: query ? `搜索 “${query}”` : '搜索工具',
    description: query ? `搜索与 ${query} 相关的 AI 工具、标签和场景。` : '搜索 AI 工具、标签和使用场景。',
    robots: 'noindex,follow',
    canonical: '/search',
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextQuery = input.trim();
    navigate(nextQuery ? `/search?q=${encodeURIComponent(nextQuery)}` : '/search');
  };

  return (
    <div className="mx-auto max-w-[1600px] px-8 py-12">
      <div className="max-w-3xl">
        <h1 className="font-headline text-4xl font-extrabold tracking-tight">站内搜索</h1>
        <p className="mt-3 text-on-surface-variant">第一版搜索优先覆盖标题、摘要、标签和场景，服务用户查找，不参与 SEO 收录。</p>
      </div>

      <form className="mt-8 max-w-3xl" onSubmit={handleSubmit}>
        <div className="flex items-center gap-3 rounded-2xl border border-outline-variant/10 bg-surface-container-low px-4 py-3">
          <Search className="h-5 w-5 text-primary-container" />
          <input
            className="w-full bg-transparent text-lg text-on-surface outline-none placeholder:text-on-surface-variant/50"
            onChange={(event) => setInput(event.target.value)}
            placeholder="搜索工具、标签、适用场景"
            value={input}
          />
          <button className="rounded-full bg-primary-container px-5 py-2 text-sm font-bold text-on-primary-container" type="submit">
            搜索
          </button>
        </div>
      </form>

      {query ? (
        <div className="mt-10">
          <div className="mb-8">
            <h2 className="font-headline text-2xl font-bold">“{query}” 的搜索结果</h2>
            <p className="mt-2 text-sm text-on-surface-variant">找到 {results.length} 个匹配项。</p>
          </div>

          {results.length ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              {results.map((tool) => (
                <div key={tool.slug}>
                  <ToolCard tool={tool} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-outline-variant/20 bg-surface-container-low p-10">
              <h3 className="font-headline text-2xl font-bold">暂时没有找到匹配结果</h3>
              <p className="mt-3 max-w-2xl text-on-surface-variant">
                你可以尝试更通用的关键词，例如“AI 写作”“会议纪要”“图片生成”，或者直接浏览高频分类页。
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {categories.slice(0, 6).map((category) => (
                  <Link
                    key={category.slug}
                    className="rounded-full bg-surface-container-high px-4 py-2 text-sm font-bold text-on-surface"
                    to={`/category/${category.slug}`}
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
      )}
    </div>
  );
}
