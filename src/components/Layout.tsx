import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  FlaskConical,
  LayoutDashboard,
  Library,
  Map as MapIcon,
  Menu,
  Mic,
  Moon,
  RefreshCw,
  Settings as SettingsIcon,
  Sun,
  Layers,
  Waypoints,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cards } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { buildReviewQueue } from '../lib/progress';
import { ProgressBar } from './ui';

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean };

const STUDY_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/journey', label: 'Learn', icon: BookOpen },
  { to: '/labs', label: 'Practice', icon: FlaskConical },
  { to: '/decisions', label: 'Investigate', icon: Compass },
  { to: '/mock', label: 'Interview', icon: Mic },
  { to: '/learn', label: 'Question bank', icon: Library },
  { to: '/review', label: 'Review', icon: RefreshCw },
];

const PRIMARY_TABS = STUDY_ITEMS;

const REFERENCE_ITEMS: NavItem[] = [
  { to: '/field-guide', label: 'Field Guide', icon: Compass },
  { to: '/glossary', label: 'Glossary', icon: Library },
  { to: '/atlas', label: 'Artifact Atlas', icon: MapIcon },
  { to: '/projects', label: 'Flagship Projects', icon: Layers },
];

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="LiDARLab dashboard">
      <span className="brand-mark" aria-hidden="true">
        <Waypoints size={22} strokeWidth={2.2} />
      </span>
      <span className="brand-text">
        <strong>LiDARLab</strong>
        <small>Photons → points → safety</small>
      </span>
    </Link>
  );
}

export function Layout() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const { store, updateSettings } = useProgress();

  const queue = useMemo(() => buildReviewQueue(cards, store), [store]);
  const introduced = Object.keys(store.cards).length;
  const dueCount = queue.totalDue;
  const theme = store.settings.theme;
  const isLight =
    theme === 'light' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: light)').matches);

  useEffect(() => {
    setNavOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle('nav-open', navOpen);
    return () => document.body.classList.remove('nav-open');
  }, [navOpen]);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);

  const toggleTheme = () => {
    updateSettings({ theme: isLight ? 'dark' : 'light' });
  };

  const badgeFor = (to: string) => (to === '/review' && dueCount > 0 ? dueCount : null);

  return (
    <div className={`app-shell${navOpen ? ' drawer-open' : ''}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="app-header">
        <button
          type="button"
          className="icon-btn app-menu-btn"
          onClick={() => setNavOpen(true)}
          aria-label="Open navigation"
          aria-expanded={navOpen}
          aria-controls="app-drawer"
        >
          <Menu size={19} aria-hidden="true" />
        </button>
        <Brand />

        <nav className="app-tabs" aria-label="Primary navigation">
          {PRIMARY_TABS.map(({ to, label, icon: Icon, end }) => {
            const badge = badgeFor(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `app-tab${isActive ? ' is-active' : ''}`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{label}</span>
                {badge !== null && <span className="app-tab-badge">{badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="app-header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Dark theme' : 'Light theme'}
          >
            {isLight ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
          </button>
          <NavLink
            to="/settings"
            className={({ isActive }) => `icon-btn app-settings-link${isActive ? ' is-active' : ''}`}
            aria-label="Settings"
            title="Settings"
          >
            <SettingsIcon size={17} aria-hidden="true" />
          </NavLink>
        </div>
      </header>

      {navOpen && (
        <button
          type="button"
          className="app-drawer-backdrop"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <aside
        id="app-drawer"
        className={`app-drawer${navOpen ? ' open' : ''}`}
        aria-label="Main navigation"
        aria-hidden={!navOpen}
        inert={!navOpen ? true : undefined}
      >
        <div className="app-drawer-head">
          <Brand />
          <button
            type="button"
            className="icon-btn app-drawer-close"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="app-drawer-nav">
          <p className="app-drawer-label">Study</p>
          {STUDY_ITEMS.map(({ to, label, icon: Icon, end }) => {
            const badge = badgeFor(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `app-drawer-item${isActive ? ' active' : ''}`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
                {badge !== null && <span className="nav-badge">{badge}</span>}
              </NavLink>
            );
          })}
          <p className="app-drawer-label">Reference</p>
          {REFERENCE_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `app-drawer-item${isActive ? ' active' : ''}`}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
          <p className="app-drawer-label">Workspace</p>
          <NavLink
            to="/settings"
            className={({ isActive }) => `app-drawer-item${isActive ? ' active' : ''}`}
          >
            <SettingsIcon size={17} aria-hidden="true" />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="app-drawer-foot">
          <div className="sidebar-progress">
            <div className="sidebar-progress-row">
              <span>
                <BookOpen size={13} aria-hidden="true" /> Concept bank
              </span>
              <span>
                {introduced}/{cards.length}
              </span>
            </div>
            <ProgressBar value={(introduced / cards.length) * 100} height={5} />
          </div>
          <button type="button" className="theme-toggle" onClick={toggleTheme}>
            {isLight ? <Moon size={15} aria-hidden="true" /> : <Sun size={15} aria-hidden="true" />}
            <span>{isLight ? 'Dark mode' : 'Light mode'}</span>
            <kbd>{theme}</kbd>
          </button>
          <p className="sidebar-note">Local-first. Your progress stays in this browser.</p>
        </div>
      </aside>

      <div className="app-main">
        <main className="page" id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
