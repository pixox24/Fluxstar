import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../lib/seo';

const featureLabels: Record<string, string> = {
  'ai-bot': 'AI 机器人专区',
  'ai-ranking': 'AI 排行榜',
  'ai-tutorial': 'AI 教程',
  'ai-news': 'AI 资讯',
  business: '商务合作',
  favorites: '收藏',
  profile: '个人中心',
  settings: '设置',
  support: '支持中心',
  pro: '专业版',
  about: '关于我们',
  'submit-tool': '提交工具',
};

export function ComingSoonPage() {
  const { feature = '' } = useParams();
  const featureLabel = featureLabels[feature] ?? '这个功能';

  usePageMeta({
    title: `${featureLabel} 即将上线`,
    description: `${featureLabel} 暂时保留占位，后续会在现有视觉框架下继续扩展。`,
    robots: 'noindex,follow',
    canonical: `/coming-soon/${feature}`,
  });

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-4xl items-center px-8 py-16">
      <div className="rounded-3xl border border-outline-variant/10 bg-surface-container-low p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-container">占位保留中</p>
        <h1 className="mt-4 font-headline text-4xl font-extrabold tracking-tight">{featureLabel} 即将上线</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-on-surface-variant">
          这个入口会保留在导航结构里，但本期不开发真实逻辑。这样既能保护现有信息架构，也不会阻断后续扩展。
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link className="rounded-full bg-primary-container px-6 py-3 font-bold text-on-primary-container" to="/">
            返回首页
          </Link>
          <Link className="rounded-full bg-surface-container-high px-6 py-3 font-bold text-on-surface" to="/search?q=AI">
            去搜索工具
          </Link>
        </div>
      </div>
    </div>
  );
}
