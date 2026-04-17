import {
  BookOpen,
  Bot,
  Brain,
  Brush,
  Code,
  Handshake,
  Home,
  MessageSquare,
  Mic,
  Newspaper,
  Search,
  Sparkles,
  Trophy,
  Video,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import seedContentData from '../../cms/src/seed/initial-content.json';
import type { Category, NavItem, Tool } from '../types/content';

type SeedCategory = Omit<Category, 'icon'>;
type SeedContent = {
  categories: SeedCategory[];
  tools: Tool[];
};

const seedContent = seedContentData as SeedContent;

const categoryIconMap: Record<string, LucideIcon> = {
  'ai-chat': MessageSquare,
  'ai-writing': BookOpen,
  'ai-image': Brush,
  'ai-video': Video,
  'ai-office': Brain,
  'ai-code': Code,
  'ai-research': Search,
  'ai-audio': Mic,
};

const toolIconOverrides: Record<string, LucideIcon> = {
  claude: MessageSquare,
  chatgpt: MessageSquare,
  kimi: MessageSquare,
  doubao: Bot,
  'notion-ai': BookOpen,
  jasper: BookOpen,
  'copy-ai': BookOpen,
  'deepl-write': BookOpen,
  'midjourney-v6': Brush,
  ideogram: Brush,
  'leonardo-ai': Brush,
  'tongyi-wanxiang': Brush,
  sora: Video,
  runway: Video,
  pika: Video,
  'kling-ai': Video,
  gamma: Brain,
  'beautiful-ai': Brain,
  tome: Brain,
  'canva-magic-design': Brain,
  cursor: Code,
  'github-copilot': Code,
  windsurf: Code,
  'tongyi-lingma': Code,
  perplexity: Search,
  genspark: Search,
  metaso: Search,
  'tiangong-search': Search,
  suno: Mic,
  udio: Mic,
  elevenlabs: Mic,
  murf: Mic,
};

export const sideNavItems: NavItem[] = [
  { label: '站点首页', path: '/', icon: Home },
  { label: 'AI 工具', path: '/search?q=AI', icon: Wrench },
  { label: 'AI 机器人', path: '/coming-soon/ai-bot', icon: Bot, badge: 'NEW' },
  { label: 'AI 排行榜', path: '/coming-soon/ai-ranking', icon: Trophy },
  { label: 'AI 教程', path: '/coming-soon/ai-tutorial', icon: BookOpen },
  { label: 'AI 资讯', path: '/coming-soon/ai-news', icon: Newspaper },
  { label: '商务合作', path: '/coming-soon/business', icon: Handshake },
];

export const topNavItems: NavItem[] = [
  { label: '发现', path: '/', icon: Search },
  { label: '趋势', path: '/coming-soon/ai-ranking', icon: Trophy },
  { label: '收藏', path: '/coming-soon/favorites', icon: BookOpen },
  { label: '关于', path: '/coming-soon/about', icon: Brain },
];

export const mobileNavItems: NavItem[] = [
  { label: '发现', path: '/', icon: Home },
  { label: '搜索', path: '/search', icon: Search },
  { label: '收藏', path: '/coming-soon/favorites', icon: BookOpen },
  { label: '个人', path: '/coming-soon/profile', icon: Bot },
];

export const categories: Category[] = seedContent.categories.map((category) => ({
  ...category,
  icon: categoryIconMap[category.slug] ?? Sparkles,
}));

export const tools: Tool[] = seedContent.tools;

export const toolLogos: Record<string, LucideIcon> = Object.fromEntries(
  tools.map((tool) => [tool.slug, toolIconOverrides[tool.slug] ?? categoryIconMap[tool.categorySlug] ?? Sparkles]),
) as Record<string, LucideIcon>;
