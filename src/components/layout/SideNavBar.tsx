import { HelpCircle, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { sideNavItems } from '../../data/siteData';

export function SideNavBar() {
  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 flex-col border-r border-on-surface/15 bg-surface px-4 py-6 lg:flex">
      <div className="mb-4 px-2">
        <p className="text-xs text-on-surface-variant/50">精选中文 AI 目录</p>
      </div>

      <div className="space-y-2">
        {sideNavItems.map((item) => (
          <NavLink
            key={item.label}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-lg px-3 py-4 transition-all ${
                isActive
                  ? 'translate-x-1 bg-surface-container-highest/50 text-primary-container'
                  : 'text-on-surface/60 hover:bg-surface-container-low hover:text-on-surface'
              }`
            }
            to={item.path}
          >
            <item.icon className="h-6 w-6" />
            <span className="font-body text-sm font-semibold uppercase tracking-widest">{item.label}</span>
            {item.badge ? (
              <span className="ml-auto rounded-full bg-primary-container px-1.5 py-0.5 text-[8px] font-bold text-on-primary-container">
                {item.badge}
              </span>
            ) : null}
          </NavLink>
        ))}
      </div>

      <div className="mt-auto space-y-4 pt-6">
        <div className="rounded-xl border border-outline-variant/15 bg-surface-container-low p-4">
          <p className="mb-2 text-xs font-bold text-primary-container">专业版访问</p>
          <p className="mb-3 text-[10px] text-on-surface-variant">后续会加入榜单、专题和更强的选型视图。</p>
          <NavLink
            className="block rounded-lg bg-surface-container-highest py-2 text-center text-[10px] font-bold uppercase tracking-widest text-on-surface transition-colors hover:bg-surface-tint/20"
            to="/coming-soon/pro"
          >
            升级到专业版
          </NavLink>
        </div>
        <div className="space-y-1">
          <NavLink
            className="flex items-center gap-3 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-on-surface/40 hover:text-on-surface"
            to="/coming-soon/settings"
          >
            <Settings className="h-4 w-4" />
            设置
          </NavLink>
          <NavLink
            className="flex items-center gap-3 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-on-surface/40 hover:text-on-surface"
            to="/coming-soon/support"
          >
            <HelpCircle className="h-4 w-4" />
            支持
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
