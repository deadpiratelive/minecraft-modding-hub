'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, BookOpen, Layers, Settings, Cpu } from 'lucide-react';
import AuthModal from './AuthModal';

export default function Header() {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<{ username: string; userUuid: string } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [userUuid, setUserUuid] = useState<string | null>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [showTooltip, setShowTooltip] = useState(false);

  // Fetch achievements & progress from API
  const fetchUserData = async (uuid: string) => {
    try {
      const res = await fetch(`/api/progress?userUuid=${uuid}`);
      if (res.ok) {
        const data = await res.json();
        setAchievements(data.achievements || []);
      }
    } catch (err) {
      console.error('Failed to load header progress:', err);
    }
  };

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          setUserUuid(data.user.userUuid);
          localStorage.setItem('mc_modding_user_uuid', data.user.userUuid);
          fetchUserData(data.user.userUuid);
          return;
        }
      }
    } catch (err) {
      console.error('Failed to fetch auth state:', err);
    }

    // Fallback to anonymous UUID
    let uuid = localStorage.getItem('mc_modding_user_uuid');
    if (!uuid) {
      uuid = crypto.randomUUID();
      localStorage.setItem('mc_modding_user_uuid', uuid);
    }
    setUserUuid(uuid);
    setCurrentUser(null);
    fetchUserData(uuid);
  };

  useEffect(() => {
    checkAuth();

    const handleProgressUpdate = () => {
      const uuid = localStorage.getItem('mc_modding_user_uuid');
      if (uuid) {
        fetchUserData(uuid);
      }
    };

    const handleAuthChanged = () => {
      checkAuth();
    };

    window.addEventListener('progressUpdated', handleProgressUpdate);
    window.addEventListener('authChanged', handleAuthChanged);
    return () => {
      window.removeEventListener('progressUpdated', handleProgressUpdate);
      window.removeEventListener('authChanged', handleAuthChanged);
    };
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        // Generate a new anonymous UUID
        const newUuid = crypto.randomUUID();
        localStorage.setItem('mc_modding_user_uuid', newUuid);
        setCurrentUser(null);
        setUserUuid(newUuid);
        setAchievements([]);
        // Notify other components
        window.dispatchEvent(new Event('progressUpdated'));
        window.dispatchEvent(new Event('authChanged'));
      }
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const navLinks = [
    { name: 'Core Overview', href: '/', icon: BookOpen },
    { name: 'Architecture & Mappings', href: '/architecture', icon: Layers },
    { name: 'Mod Loaders', href: '/loaders', icon: Cpu },
    { name: 'Workflow Guide', href: '/workflow', icon: Settings },
    { name: 'Quiz & Progress', href: '/quiz', icon: Trophy },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-nav px-6 py-4 flex items-center justify-between">
      {/* Brand Logo */}
      <Link href="/" className="flex items-center gap-3 group">
        <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center font-syne font-extrabold text-lg text-dark-bg shadow-[0_0_15px_rgba(0,242,254,0.3)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_25px_rgba(242,153,74,0.5)]">
          M
        </div>
        <div className="flex flex-col">
          <span className="font-syne font-extrabold text-lg tracking-wider text-white group-hover:text-primary transition-colors">
            MC MODDING
          </span>
          <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
            ARCH PORTAL
          </span>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="hidden md:flex items-center gap-1">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'text-primary bg-primary/10 border border-primary/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Session & Achievements */}
      <div className="flex items-center gap-3">
        {/* Mobile Nav Button (fallback link to quiz) */}
        <Link 
          href="/quiz" 
          className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
        >
          <Trophy className="w-5 h-5 text-secondary" />
        </Link>

        {/* Achievements widget */}
        <div 
          className="relative"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <div className="flex items-center gap-2 bg-secondary/10 hover:bg-secondary/20 border border-secondary/30 rounded-full px-4 py-1.5 cursor-pointer text-xs font-semibold text-secondary transition-all">
            <Trophy className="w-3.5 h-3.5 animate-pulse" />
            <span>{achievements.length} / 5 Unlocked</span>
          </div>

          {showTooltip && (
            <div className="absolute right-0 mt-2 w-64 p-4 rounded-xl glass-panel shadow-2xl border border-white/10 text-xs z-50 animate-fadeIn">
              <h4 className="font-syne font-bold text-white mb-2 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-secondary" /> Achievements Tracker
              </h4>
              {achievements.length === 0 ? (
                <p className="text-gray-500 italic">No achievements unlocked yet. Read guides and pass the quiz to unlock achievements!</p>
              ) : (
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="p-2 bg-white/5 rounded border border-white/5">
                      <div className="font-bold text-white">{ach.title}</div>
                      <div className="text-[10px] text-gray-400">{ach.description}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Authentication State */}
        <div className="flex items-center gap-2">
          {currentUser ? (
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full pl-3 pr-1 py-0.5 text-xs font-medium text-gray-300">
              <span className="font-mono text-primary max-w-[90px] truncate" title={currentUser.username}>
                {currentUser.username}
              </span>
              <button
                onClick={handleLogout}
                className="px-2.5 py-1 bg-white/5 hover:bg-red-500/10 hover:text-red-400 rounded-full text-[9px] font-bold tracking-wider uppercase transition-all"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-4 py-1.5 bg-gradient-to-r from-primary to-secondary hover:scale-[1.02] active:scale-[0.98] text-dark-bg text-xs font-bold tracking-wide rounded-full transition-all shadow-[0_0_10px_rgba(0,242,254,0.15)]"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(username, userUuid) => {
          setCurrentUser({ username, userUuid });
        }}
      />
    </header>
  );
}
