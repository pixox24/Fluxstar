import { ArrowUpRight, Flame, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toolLogos } from '../../data/siteData';
import type { Tool } from '../../types/content';

type ToolCardProps = {
  tool: Tool;
};

export function ToolCard({ tool }: ToolCardProps) {
  const Icon = toolLogos[tool.slug] ?? ArrowUpRight;

  return (
    <Link
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-surface-container-low transition-all duration-300 hover:bg-surface-container-high"
      to={`/tool/${tool.slug}`}
    >
      <div className="relative aspect-video overflow-hidden">
        <img
          alt={tool.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
          src={tool.coverImage}
        />
        {tool.isNew ? (
          <div className="absolute left-4 top-4 rounded bg-surface/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary-container backdrop-blur-sm">
            新收录
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-outline-variant/20 bg-surface-container-highest">
            <Icon className="h-5 w-5 text-primary-container" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-headline text-lg font-bold text-on-surface">{tool.title}</h3>
            <p className="truncate text-xs text-on-surface-variant">{tool.tagline}</p>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {tool.tags.slice(0, 3).map((tag) => (
            <span
              key={tag.slug}
              className="rounded bg-surface-container-highest px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant"
            >
              {tag.name}
            </span>
          ))}
        </div>

        <p className="text-truncate-2 mb-4 text-sm leading-relaxed text-on-surface-variant">{tool.excerpt}</p>

        <div className="mt-auto flex items-center justify-between border-t border-outline-variant/10 pt-3 text-on-surface-variant">
          <div className="flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-primary-container" />
            <span className="text-xs font-bold">{tool.monthlyVisits}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Layers className="h-4 w-4" />
            <span className="text-xs font-bold">{tool.pricingModel}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
