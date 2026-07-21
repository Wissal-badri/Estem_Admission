import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Bell, LogOut, LayoutDashboard, FileText, User, MessageSquare, ChevronDown, Sun, Moon } from 'lucide-react';
import { useState } from 'react';

import LogoEstem from '../assets/logoEstem.png';

/**
 * MainLayout — top navbar layout for prospect-facing pages.
 */
const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    if (document.documentElement.classList.contains('dark')) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('estem_theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('estem_theme', 'dark');
      setIsDark(true);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* ── Navbar ─────────────────────────────────────── */}
      <nav className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-charcoal-100 px-6 py-0">
        <div className="page-container flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <img src={LogoEstem} alt="ESTEM" className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105" />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="hidden sm:block text-[10px] text-primary-600 font-bold bg-primary-50 border border-primary-100 rounded-full px-2 py-0.5 uppercase tracking-wider">Portail Étudiant</span>
              </div>
              <span className="hidden md:block text-[11px] text-charcoal-400 font-medium mt-0.5">Votre avenir prend une dimension internationale</span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {[
              { to: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
              { to: '/application', icon: FileText, label: 'Ma Candidature' },
              { to: '/chat', icon: MessageSquare, label: 'Assistant IA' },
              { to: '/profile', icon: User, label: 'Mon Profil' },
            ].map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-charcoal-500 hover:text-primary-500 hover:bg-primary-50 text-sm font-medium transition-all duration-200"
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* User Menu & Theme Toggle */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-charcoal-500 dark:text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-700/50 hover:text-charcoal-800 dark:hover:text-charcoal-100 transition-all"
              title={isDark ? "Mode clair" : "Mode sombre"}
            >
              {isDark ? <Sun size={18} className="text-yellow-500" /> : <Moon size={18} />}
            </button>

            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 pl-3 pr-2 py-2 rounded-xl hover:bg-charcoal-50 dark:hover:bg-charcoal-700/50 transition-colors"
              >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-xs font-bold">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <span className="hidden sm:block text-sm font-semibold text-charcoal-700">{user?.firstName}</span>
              <ChevronDown size={14} className={`text-charcoal-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-charcoal-100 py-2 animate-fade-in z-50">
                <div className="px-4 py-2 border-b border-charcoal-50 mb-1">
                  <p className="text-sm font-semibold text-charcoal-800">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-charcoal-400 truncate">{user?.email}</p>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-charcoal-600 hover:bg-charcoal-50 hover:text-charcoal-900 transition-colors"
                >
                  <User size={14} />
                  Mon Profil
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={14} />
                  Déconnexion
                </button>
              </div>
            )}
          </div>
          </div>
        </div>
      </nav>

      {/* ── Page Content ─────────────────────────────────── */}
      <main className="flex-1 animate-fade-in">
        {children}
      </main>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="bg-charcoal-800 text-white/60 text-xs text-center py-4">
        © {new Date().getFullYear()} ESTEM — Tous droits réservés &nbsp;|&nbsp; admission@estem.ma
      </footer>
    </div>
  );
};

export default MainLayout;
