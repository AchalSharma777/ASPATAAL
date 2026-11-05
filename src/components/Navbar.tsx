import { HeartPulse, Menu, X, User, LogOut, LayoutDashboard, Building2, CalendarClock, Sun, Moon } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { navigate } from '@/lib/router';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate({ name: 'home' });
  };

  const scrollToHowItWorks = () => {
    if (window.location.hash.replace(/^#\/?/, '') !== '') {
      navigate({ name: 'home' });
      setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLink = (label: string, onClick: () => void) => (
    <button
      onClick={() => { onClick(); setMenuOpen(false); }}
      className="text-sm font-medium text-gray-600 hover:text-amber-600 dark:text-gray-300 dark:hover:text-amber-400 transition-colors"
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => navigate({ name: 'home' })} className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-200">
              <HeartPulse size={22} />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">ASPATAAL</span>
          </button>

          <nav className="hidden md:flex items-center gap-6">
            {navLink('Find Care', () => navigate({ name: 'facilities' }))}
            {navLink('How It Works', scrollToHowItWorks)}
            {user && profile?.role === 'patient' && navLink('My Bookings', () => navigate({ name: 'my-bookings' }))}
            {user && profile?.role === 'facility_manager' && navLink('Dashboard', () => navigate({ name: 'facility-dashboard' }))}
            {!user && navLink('Register Facility', () => navigate({ name: 'auth', mode: 'signup', role: 'facility_manager' }))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 hover:text-amber-600 dark:hover:text-amber-400 flex items-center justify-center transition-all duration-300"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/30 rounded-full">
                  <User size={16} className="text-amber-600 dark:text-amber-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{profile?.full_name}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate({ name: 'auth', mode: 'signin' })}
                  className="text-sm font-medium text-gray-600 hover:text-amber-600 dark:text-gray-300 dark:hover:text-amber-400 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate({ name: 'auth', mode: 'signup', role: 'patient' })}
                  className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-sm font-semibold px-5 py-2 rounded-full hover:shadow-lg hover:shadow-amber-200 dark:hover:shadow-amber-900/40 transition-all"
                >
                  Sign Up Free
                </button>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-all"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <button className="text-gray-600 dark:text-gray-300" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 px-4 py-4 space-y-3 animate-fade-in">
          <button onClick={() => { navigate({ name: 'facilities' }); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left py-2 text-gray-700 dark:text-gray-200">
            <Building2 size={18} className="text-amber-500" /> Find Care
          </button>
          <button onClick={() => { scrollToHowItWorks(); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left py-2 text-gray-700 dark:text-gray-200">
            <HeartPulse size={18} className="text-amber-500" /> How It Works
          </button>
          {user && profile?.role === 'patient' && (
            <button onClick={() => { navigate({ name: 'my-bookings' }); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left py-2 text-gray-700 dark:text-gray-200">
              <CalendarClock size={18} className="text-amber-500" /> My Bookings
            </button>
          )}
          {user && profile?.role === 'facility_manager' && (
            <button onClick={() => { navigate({ name: 'facility-dashboard' }); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left py-2 text-gray-700 dark:text-gray-200">
              <LayoutDashboard size={18} className="text-amber-500" /> Dashboard
            </button>
          )}
          {!user && (
            <button onClick={() => { navigate({ name: 'auth', mode: 'signup', role: 'facility_manager' }); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left py-2 text-gray-700 dark:text-gray-200">
              <Building2 size={18} className="text-amber-500" /> Register Facility
            </button>
          )}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
            {user ? (
              <button onClick={() => { handleSignOut(); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left py-2 text-red-500">
                <LogOut size={18} /> Sign Out
              </button>
            ) : (
              <div className="flex gap-3">
                <button onClick={() => { navigate({ name: 'auth', mode: 'signin' }); setMenuOpen(false); }} className="flex-1 py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg">Sign In</button>
                <button onClick={() => { navigate({ name: 'auth', mode: 'signup', role: 'patient' }); setMenuOpen(false); }} className="flex-1 py-2 text-center text-sm font-semibold text-white bg-amber-400 rounded-lg">Sign Up</button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
