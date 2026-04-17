import { Outlet } from 'react-router-dom';
import { MobileBottomNav } from './MobileBottomNav';
import { SideNavBar } from './SideNavBar';
import { TopNavBar } from './TopNavBar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container">
      <TopNavBar />
      <div className="flex pt-16">
        <SideNavBar />
        <main className="min-w-0 flex-1 pb-24 md:pb-0">
          <Outlet />
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
