import { Outlet } from 'react-router-dom';
import TopNav from '../components/layout/TopNav.jsx';

export default function AppLayout() {
  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden bg-canvas">
      <TopNav />
      <main className="app-main flex-1 min-h-0 overflow-y-auto print:overflow-visible page-enter">
        <div className="mx-auto max-w-[1440px] sm:px-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
