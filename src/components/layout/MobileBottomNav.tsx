import { NavLink } from 'react-router-dom';
import { mobileNavItems } from '../../data/siteData';

export function MobileBottomNav() {
  return (
    <div className="fixed bottom-0 left-0 z-50 w-full border-t border-outline-variant/10 bg-surface/90 px-6 py-3 backdrop-blur-xl md:hidden">
      <div className="flex items-center justify-between">
        {mobileNavItems.map((item) => (
          <NavLink
            key={item.label}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 ${isActive ? 'text-primary-container' : 'text-on-surface-variant'}`
            }
            to={item.path}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-[10px] font-bold uppercase tracking-tight">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
