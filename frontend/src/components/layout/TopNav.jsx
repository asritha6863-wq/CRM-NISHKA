import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FileText, LogOut, Building2, GitBranch, LayoutDashboard, DatabaseBackup } from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useGlobalFilter } from '../../context/GlobalFilterContext.jsx';
import { useTabs } from '../../context/TabContext.jsx';
import { canAccessId } from '../../utils/accessMenu.js';
import { visibleMenus, menuForPath, isOnPath } from './navMenu.js';

// Literal class names so Tailwind keeps them
const COLS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };
const ROLE_LABEL = { ADMIN: 'Administrator', MANAGER: 'Branch Manager', SALES: 'Sales Executive' };
const SELECT = 'bg-transparent text-xs text-white focus:outline-none cursor-pointer max-w-[9rem] truncate [&>option]:text-gray-900';

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Maroon header with the welcome line, the menu buttons and a drop-down panel for the chosen menu */
export default function TopNav() {
  const { user, logout } = useAuth();
  const { openTab } = useTabs();
  const navigate = useNavigate();
  const location = useLocation();
  const { companies, branches, companyId, branchId, setCompanyId, setBranchId } = useGlobalFilter();

  const [openMenu, setOpenMenu] = useState(null);
  const [userOpen, setUserOpen] = useState(false);
  const [alerts, setAlerts] = useState(null);
  const wrapRef = useRef(null);

  const menus = visibleMenus(user);
  const currentMenu = menuForPath(menus, location.pathname);
  const panel = menus.find((m) => m.id === openMenu);
  const canSeeReminders = canAccessId(user, 'remainder-center');

  // Close everything when the page changes
  useEffect(() => { setOpenMenu(null); setUserOpen(false); }, [location.pathname]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!openMenu && !userOpen) return undefined;
    const close = () => { setOpenMenu(null); setUserOpen(false); };
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) close(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [openMenu, userOpen]);

  // Alerts = pending reminders due today or earlier
  useEffect(() => {
    if (!canSeeReminders) return;
    api.get('/reminders', { params: { status: 'PENDING', dateTo: localToday(), limit: 1 } })
      .then((r) => setAlerts(r.data?.total ?? 0))
      .catch(() => setAlerts(null));
  }, [canSeeReminders, location.pathname]);

  const go = (item) => {
    openTab({ id: item.id, label: item.label, path: item.path });
    navigate(item.path);
  };
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div ref={wrapRef} className="no-print relative z-30 shrink-0">
      <header className="bg-nav text-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] text-white/75 truncate">Welcome back, {user?.name}</p>
            <button onClick={() => go({ id: 'dashboard', label: 'Dashboard', path: '/dashboard' })}
              className="text-xl font-bold tracking-tight hover:text-white/90" title="Dashboard">
              Nishka CRM
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0 pt-1">
            {user?.role === 'ADMIN' && (
              <div className="hidden lg:flex items-center gap-2">
                <label className="flex items-center gap-1.5 h-8 px-2.5 rounded-full border border-white/25 bg-white/5">
                  <Building2 className="w-3.5 h-3.5 text-white/70 shrink-0" />
                  <select value={companyId} onChange={(e) => setCompanyId(e.target.value)} className={SELECT} aria-label="Company">
                    <option value="">All companies</option>
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-1.5 h-8 px-2.5 rounded-full border border-white/25 bg-white/5">
                  <GitBranch className="w-3.5 h-3.5 text-white/70 shrink-0" />
                  <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={SELECT} aria-label="Branch">
                    <option value="">All branches</option>
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </label>
              </div>
            )}
            {user?.role === 'MANAGER' && user.branch?.name && (
              <span className="hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-white/25 text-xs">
                <GitBranch className="w-3.5 h-3.5" /> {user.branch.name}
              </span>
            )}

            {canSeeReminders && (
              <button onClick={() => go({ id: 'remainder-center', label: 'Reminders', path: '/engagement/reminders' })}
                className="h-8 px-4 rounded-full border border-white/40 text-sm hover:bg-white/10 transition-colors"
                title="Pending reminders due today or earlier">
                Alerts{alerts !== null && <span className="ml-1">{alerts}</span>}
              </button>
            )}

            <div className="relative">
              <button onClick={() => { setUserOpen((o) => !o); setOpenMenu(null); }} aria-expanded={userOpen} aria-haspopup="menu"
                title={user?.name}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-sm font-semibold">
                {user?.name?.[0]?.toUpperCase() || '?'}
              </button>
              {userOpen && (
                <div role="menu" className="absolute right-0 top-10 w-56 rounded-xl bg-white text-gray-800 shadow-2xl border border-gray-100 py-1.5 z-50">
                  <div className="px-3 py-2 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                    <p className="text-[11px] text-gray-400 uppercase tracking-wide">{ROLE_LABEL[user?.role] || user?.role}</p>
                    {user?.email && <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>}
                  </div>
                  <button role="menuitem" onClick={() => go({ id: 'dashboard', label: 'Dashboard', path: '/dashboard' })}
                    className="w-full flex items-center gap-2 px-3 h-9 text-sm hover:bg-nav-50">
                    <LayoutDashboard className="w-4 h-4 text-gray-500" /> Dashboard
                  </button>
                  {user?.role === 'ADMIN' && (
                    <button role="menuitem" onClick={() => go({ id: 'backup', label: 'Backup and restore', path: '/masters/backup' })}
                      className="w-full flex items-center gap-2 px-3 h-9 text-sm hover:bg-nav-50">
                      <DatabaseBackup className="w-4 h-4 text-gray-500" /> Backup and restore
                    </button>
                  )}
                  <button role="menuitem" onClick={handleLogout} className="w-full flex items-center gap-2 px-3 h-9 text-sm text-red-600 hover:bg-red-50">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <nav className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-3 pb-6 flex flex-wrap gap-1" aria-label="Main menu">
          {menus.map((m) => {
            const highlighted = openMenu ? openMenu === m.id : currentMenu === m.id;
            return (
              <button key={m.id} onClick={() => setOpenMenu((o) => (o === m.id ? null : m.id))}
                aria-expanded={openMenu === m.id} aria-haspopup="true"
                className={`shrink-0 h-8 px-3 rounded-md text-sm font-medium transition-colors ${
                  highlighted ? 'bg-white text-nav' : 'text-white/90 hover:bg-white/10'}`}>
                {m.label}
              </button>
            );
          })}
        </nav>
      </header>

      {panel && (
        <div className="absolute inset-x-0 top-full bg-white border-b-2 border-gold shadow-[0_16px_32px_-12px_rgba(0,0,0,0.3)] max-h-[70vh] overflow-y-auto">
          <div className={`mx-auto max-w-[1440px] px-4 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 ${COLS[Math.min(panel.sections.length, 4)]} gap-x-4 gap-y-6`}>
            {panel.sections.map((s) => (
              <div key={s.label} className="min-w-0">
                <p className="text-[13px] font-semibold text-accent pb-2 border-b border-gray-200">{s.label}</p>
                <ul className="mt-2 space-y-0.5">
                  {s.items.map((i) => {
                    const active = isOnPath(location.pathname, i.path);
                    return (
                      <li key={i.id}>
                        <button onClick={() => go(i)} aria-current={active ? 'page' : undefined}
                          className={`w-full flex items-center gap-2.5 px-1.5 py-1.5 rounded-md text-sm text-left transition-colors ${
                            active ? 'bg-nav-50 text-nav font-semibold' : 'text-gray-800 hover:bg-nav-50'}`}>
                          <FileText className="w-4 h-4 text-gold shrink-0" />
                          <span className="truncate">{i.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
