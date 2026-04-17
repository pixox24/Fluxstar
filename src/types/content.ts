import type { LucideIcon } from 'lucide-react';

export type Tag = {
  name: string;
  slug: string;
};

export type CoreFeature = {
  title: string;
  description: string;
  value: string;
  scenario: string;
};

export type UseCase = {
  title: string;
  description: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type Category = {
  slug: string;
  name: string;
  shortLabel: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  descriptionLines: string[];
  icon: LucideIcon;
};

export type Tool = {
  slug: string;
  title: string;
  tagline: string;
  excerpt: string;
  description: string[];
  targetUsers: string[];
  coreFeatures: CoreFeature[];
  useCases: UseCase[];
  pros: string[];
  cons: string[];
  pricingText: string;
  pricingModel: string;
  platforms: string[];
  languages: string[];
  needLogin: boolean;
  faqItems: FaqItem[];
  relatedToolSlugs: string[];
  categorySlug: string;
  tags: Tag[];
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

export type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
  description?: string;
};

