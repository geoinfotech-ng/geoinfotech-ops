import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, LogOut, ChevronDown, Search } from 'lucide-react';
import { getInitials } from '../../utils/formatters';

export default function Header() {
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="flex items-center justify-between h-14 px-6 bg-white border-b border-surface-200">
      {/* Search */}
      <div className="relative w-72">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          placeholder="Search projects, tasks, OKRs…"
          className="w-full pl-9 pr-3 py-2 text-sm bg-surface-50 border border-surface-200 rounded-md
                     placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Environment badge */}
        {import.meta.env.VITE_ENV === 'development' && (
          <span className="badge-warning">DEV</span>
        )}

        {/* Notifications */}
        <button className="relative p-2 rounded-md text-ink-500 hover:bg-surface-50 transition-colors">
          <Bell size={18} />
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-surface-50 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-2xs font-medium">
              {getInitials(user?.name)}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-sm font-medium text-ink-800 leading-tight">{user?.name}</div>
              <div className="text-2xs text-ink-500">{user?.role}</div>
            </div>
            <ChevronDown size={14} className="text-ink-400" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-surface-200 rounded-lg shadow-dropdown z-50">
              <div className="px-3 py-2 border-b border-surface-100">
                <div className="text-sm font-medium">{user?.name}</div>
                <div className="text-2xs text-ink-500">{user?.email}</div>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-ink-700 hover:bg-surface-50 transition-colors"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
