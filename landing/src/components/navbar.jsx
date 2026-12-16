import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wrench, Zap, LayoutDashboard, LogOut } from 'lucide-react';
import { useScroll, useMobileMenu, useAuth } from '../hooks';
import { NAV_LINKS, APP_URL } from '../constants';
import { cn } from '../utils';
import { MobileMenu } from './navbar/MobileMenu';
import { MobileMenuButton } from './navbar/MobileMenuButton';
import { ThemeToggle } from './ui/ThemeToggle';
import { Login } from './forms';

/**
 * Lampu sorot di atas tab aktif — efek "tubelight".
 * Berpindah antar tab lewat layoutId bersama milik framer-motion.
 */
function Tubelight() {
  return (
    <motion.span
      layoutId="navlamp"
      aria-hidden="true"
      initial={false}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="absolute inset-0 -z-10 rounded-full bg-accent/10"
    >
      <span className="absolute -top-[9px] left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-accent">
        <span className="absolute -left-2 -top-2 block h-6 w-12 rounded-full bg-accent/25 blur-md" />
        <span className="absolute -top-1 block h-6 w-8 rounded-full bg-accent/20 blur-md" />
        <span className="absolute left-2 top-0 block h-4 w-4 rounded-full bg-accent/25 blur-sm" />
      </span>
    </motion.span>
  );
}

/**
 * Tentukan tautan mana yang sedang dilihat berdasarkan posisi gulir,
 * supaya lampu ikut berpindah saat halaman digulir, bukan hanya saat diklik.
 */
function useActiveSection(links) {
  const [active, setActive] = useState(links[0]?.href);

  useEffect(() => {
    const ids = links.map((l) => l.href.replace('#', ''));

    const hitung = () => {
      const batas = window.scrollY + window.innerHeight * 0.3;
      let terpilih = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= batas) terpilih = id;
      }
      setActive('#' + terpilih);
    };

    hitung();
    window.addEventListener('scroll', hitung, { passive: true });
    window.addEventListener('resize', hitung);
    return () => {
      window.removeEventListener('scroll', hitung);
      window.removeEventListener('resize', hitung);
    };
  }, [links]);

  return [active, setActive];
}

/**
 * Main navigation bar — pil mengambang dengan penanda tubelight (Soft UI)
 */
export default function Navbar() {
  const scrolled = useScroll(40);
  const mobileMenu = useMobileMenu();
  const { user, token, isLoggedIn, loading, login, logout } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [active, setActive] = useActiveSection(NAV_LINKS);

  const displayName = user?.name || user?.email || 'Pengguna';
  const initial = displayName.charAt(0).toUpperCase();

  // SSO handoff: carry the session to the dashboard app (separate origin) via a
  // URL hash fragment so the user doesn't have to log in again there.
  const dashboardUrl = token ? `${APP_URL}#token=${encodeURIComponent(token)}` : APP_URL;

  const handleLinkClick = useCallback(() => {
    mobileMenu.close();
  }, [mobileMenu]);

  const handleLoginClick = useCallback(() => {
    mobileMenu.close();
    setLoginOpen(true);
  }, [mobileMenu]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:pt-4">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'relative flex h-16 items-center gap-2 rounded-full border border-line bg-panel/90 px-2.5 backdrop-blur-lg transition-shadow duration-500',
            scrolled ? 'shadow-soft-lg' : 'shadow-soft'
          )}
        >
          {/* Brand */}
          <a href="#hero" className="group flex shrink-0 items-center gap-2.5 pl-1 pr-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-base text-accent shadow-soft-in transition-transform duration-500 group-hover:rotate-[60deg]">
              <Wrench size={18} strokeWidth={2.4} />
            </span>
            <span className="font-display text-[1.65rem] leading-none tracking-wide text-ink">
              Botak<span className="text-accent">.</span>
              <span className="hidden lg:inline"> Engine Speed</span>
            </span>
          </a>

          {/* Links di tengah bar — dengan penanda tubelight */}
          <nav className="mx-auto hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setActive(link.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                    isActive ? 'text-accent' : 'text-ink2 hover:text-ink'
                  )}
                >
                  {link.label}
                  {isActive && <Tubelight />}
                </a>
              );
            })}
          </nav>

          {/* Theme toggle + CTA / Session */}
          <ThemeToggle className="hidden md:flex" />

          {isLoggedIn ? (
            <div className="hidden items-center gap-2 md:flex">
              {/* Session pill → go to dashboard (auto-login via SSO handoff) */}
              <motion.a
                href={dashboardUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                title={`Login sebagai ${displayName} — buka Dashboard`}
                className="flex h-11 items-center gap-2 rounded-full border border-line bg-base pl-1.5 pr-4 shadow-soft-in-sm transition hover:shadow-soft"
              >
                <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                  {initial}
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-base bg-emerald-500" />
                </span>
                <span className="flex flex-col leading-none">
                  <span className="max-w-[120px] truncate text-sm font-semibold text-ink">{displayName}</span>
                  <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <LayoutDashboard size={11} strokeWidth={2.6} />
                    Dashboard
                  </span>
                </span>
              </motion.a>

              {/* Logout */}
              <button
                type="button"
                onClick={logout}
                title="Keluar dari sesi"
                aria-label="Keluar"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-base text-accent shadow-soft-in-sm transition hover:shadow-soft"
              >
                <LogOut size={18} strokeWidth={2.4} />
              </button>
            </div>
          ) : (
            <motion.button
              type="button"
              onClick={handleLoginClick}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className={cn(
                'hidden h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(224,70,59,0.3)] transition-colors hover:bg-accentDark md:inline-flex',
                loading && 'pointer-events-none opacity-60'
              )}
            >
              <Zap size={16} strokeWidth={2.6} />
              Login
            </motion.button>
          )}

          {/* Mobile */}
          <div className="ml-auto flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <MobileMenuButton isOpen={mobileMenu.isOpen} onClick={mobileMenu.toggle} />
          </div>
        </motion.div>

        <MobileMenu
          isOpen={mobileMenu.isOpen}
          links={NAV_LINKS}
          onLinkClick={handleLinkClick}
          isLoggedIn={isLoggedIn}
          displayName={displayName}
          initial={initial}
          dashboardUrl={dashboardUrl}
          onLogout={logout}
          onLoginClick={handleLoginClick}
        />
      </div>

      <Login
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={login}
      />
    </header>
  );
}
