import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Compass, PlusCircle, Scale, Bell, UserCheck, 
  Menu, X, Sparkles, ChevronDown, Check, LogOut, LayoutDashboard, Shield,
  Sun, Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../context/ThemeContext.js';

export const Navbar: React.FC = () => {
  const { user, logout, quickSwitch, notifications, unreadCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [demoSwitchOpen, setDemoSwitchOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isStaff = user?.role === 'ADMIN' || user?.role === 'OPS_MANAGER';

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      {/* Top Demo Bar for Easy Testing */}
      <div className="bg-brand-midnight text-white py-1 px-4 text-[11px] flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-saffron animate-pulse" />
          <span className="font-semibold text-slate-200">
            Intelligent Collective Travel Marketplace
          </span>
          <span className="hidden sm:inline text-slate-400">| "Travel Together. Save Together."</span>
        </div>

        {/* Right tools in top bar: Role Switcher & Theme Toggle */}
        <div className="flex items-center gap-2">
          {/* Theme Quick Switcher in Top Bar */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition flex items-center justify-center text-xs"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-sky-300" />
            )}
          </button>

          {/* 1-Click Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setDemoSwitchOpen(!demoSwitchOpen)}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 text-brand-saffron hover:bg-slate-700 transition font-bold text-[11px]"
            >
              <UserCheck className="w-3 h-3 text-brand-teal" />
              <span>Role Switcher: <strong>{user ? `${user.fullName} (${user.role})` : 'Guest'}</strong></span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {demoSwitchOpen && (
              <div className="absolute right-0 mt-1.5 w-64 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-2xl shadow-elevated border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
                  1-Click Testing Profiles
                </div>
                <button
                  onClick={() => { quickSwitch('admin'); setDemoSwitchOpen(false); navigate('/admin'); }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-700/60 flex items-center justify-between font-medium"
                >
                  <div>
                    <div className="font-bold text-brand-midnight dark:text-white">Vikramaditya (Admin)</div>
                    <div className="text-[10px] text-slate-400">Full negotiation & platform oversight</div>
                  </div>
                  {user?.email === 'admin@routogether.com' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
                <button
                  onClick={() => { quickSwitch('ops'); setDemoSwitchOpen(false); navigate('/admin'); }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-700/60 flex items-center justify-between font-medium"
                >
                  <div>
                    <div className="font-bold text-brand-midnight dark:text-white">Ananya (Ops Manager)</div>
                    <div className="text-[10px] text-slate-400">Bulk airline desk procurement</div>
                  </div>
                  {user?.email === 'ops@routogether.com' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
                <button
                  onClick={() => { quickSwitch('arjun'); setDemoSwitchOpen(false); navigate('/dashboard'); }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-700/60 flex items-center justify-between font-medium"
                >
                  <div>
                    <div className="font-bold text-brand-midnight dark:text-white">Arjun Sharma (Customer)</div>
                    <div className="text-[10px] text-slate-400">Diwali BLR → DEL flight passenger</div>
                  </div>
                  {user?.email === 'arjun.sharma@example.com' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
                <button
                  onClick={() => { quickSwitch('priya'); setDemoSwitchOpen(false); navigate('/dashboard'); }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-700/60 flex items-center justify-between font-medium"
                >
                  <div>
                    <div className="font-bold text-brand-midnight dark:text-white">Priya Patel (Customer)</div>
                    <div className="text-[10px] text-slate-400">Chhath Puja BOM → PAT group organizer</div>
                  </div>
                  {user?.email === 'priya.patel@example.com' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
                <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>
                {user && (
                  <button
                    onClick={() => { logout(); setDemoSwitchOpen(false); navigate('/'); }}
                    className="w-full text-left px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 font-bold"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Log Out to Guest
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9">
            <img src="/logo-icon.svg" alt="Routogether Icon" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight font-brand flex items-center">
              <span className="text-brand-midnight dark:text-white">ROUTO</span>
              <span className="text-brand-teal">GETHER</span>
            </span>
            <span className="text-[9px] font-bold text-brand-saffron tracking-wider block -mt-1 uppercase">
              One Route. Shared Savings.
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <Link
            to="/discover"
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
              isActive('/discover')
                ? 'bg-brand-softGrey dark:bg-slate-800 text-brand-midnight dark:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-brand-midnight dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <Compass className="w-4 h-4 text-brand-teal" />
            <span>Discover Groups</span>
          </Link>

          <Link
            to="/create-group"
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
              isActive('/create-group')
                ? 'bg-brand-softGrey dark:bg-slate-800 text-brand-midnight dark:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-brand-midnight dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-brand-saffron" />
            <span>Create a Group</span>
          </Link>

          <Link
            to="/compare"
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
              isActive('/compare')
                ? 'bg-brand-softGrey dark:bg-slate-800 text-brand-midnight dark:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-brand-midnight dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <Scale className="w-4 h-4 text-brand-teal" />
            <span>Multi-Modal Compare</span>
          </Link>

          {isStaff && (
            <Link
              to="/admin"
              className={`px-3 py-2 rounded-xl text-sm font-bold transition flex items-center gap-1.5 ${
                isActive('/admin')
                  ? 'bg-brand-midnight text-white'
                  : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800'
              }`}
            >
              <Shield className="w-4 h-4 text-brand-saffron" />
              <span>Admin Console</span>
            </Link>
          )}
        </nav>

        {/* User Right Actions */}
        <div className="flex items-center gap-3">
          {/* Main Dark/Light Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark/light mode"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition flex items-center gap-1.5 text-xs font-bold"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden lg:inline text-[11px]">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span className="hidden lg:inline text-[11px]">Dark</span>
              </>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:text-brand-midnight dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 relative transition"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-brand-saffron text-brand-midnight font-extrabold text-[10px] rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-elevated border border-slate-200 dark:border-slate-700 p-3 z-50 animate-in fade-in zoom-in-95">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-700 mb-2">
                      <span className="text-xs font-bold text-brand-midnight dark:text-white">Notifications</span>
                      <span className="text-[10px] bg-brand-mint text-emerald-900 font-bold px-2 py-0.5 rounded-full">
                        {notifications.length} recent
                      </span>
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <div className="text-xs text-slate-400 py-4 text-center">No notifications yet</div>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <div key={n.id} className="p-2 bg-slate-50 dark:bg-slate-700/60 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                            <div className="font-bold text-brand-midnight dark:text-white">{n.title}</div>
                            <div className="text-slate-600 dark:text-slate-300 text-[11px] mt-0.5">{n.message}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Dashboard CTA */}
              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-brand-midnight dark:text-white font-bold text-xs sm:text-sm transition"
              >
                <LayoutDashboard className="w-4 h-4 text-brand-teal" />
                <span>My Dashboard</span>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth?mode=login"
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-brand-midnight dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=register"
                className="px-4 py-2 rounded-xl bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight text-xs sm:text-sm font-extrabold transition shadow-sm"
              >
                Join Free
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-brand-midnight dark:hover:text-white rounded-xl"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-2">
          <Link
            to="/discover"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Discover Groups
          </Link>
          <Link
            to="/create-group"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Create a Travel Group
          </Link>
          <Link
            to="/compare"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Multi-Modal Comparison
          </Link>
          {user && (
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-brand-midnight dark:text-white bg-slate-100 dark:bg-slate-800"
            >
              My Dashboard
            </Link>
          )}
          {isStaff && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-indigo-900 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60"
            >
              Admin & Operations Console
            </Link>
          )}

          {/* Theme toggle in mobile drawer */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between px-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Theme Mode</span>
            <button
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
