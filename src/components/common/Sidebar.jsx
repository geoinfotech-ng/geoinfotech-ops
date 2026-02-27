import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import {
  LayoutDashboard, Target, FolderKanban, CheckSquare,
  Building2, Users, FileText, Activity, Settings,
  ChevronLeft, ChevronRight,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', permission: null },
  { to: '/okrs', icon: Target, label: 'OKRs', permission: null },
  { to: '/projects', icon: FolderKanban, label: 'Projects', permission: null },
  { to: '/tasks', icon: CheckSquare, label: 'My Tasks', permission: null },
  { to: '/departments', icon: Building2, label: 'Departments', permission: 'department.create' },
  { to: '/people', icon: Users, label: 'People', permission: 'user.manage' },
  { to: '/files', icon: FileText, label: 'Files', permission: null },
  { to: '/activity', icon: Activity, label: 'Activity', permission: 'activity.view_all' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const { can } = usePermissions();

  const filteredItems = NAV_ITEMS.filter(
    (item) => !item.permission || can(item.permission)
  );

  return (
    <aside
      className={`flex flex-col bg-ink-900 text-white transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-56'
      } min-h-screen`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="Geoinfotech"
          className="w-8 h-8 flex-shrink-0 object-contain"
        />
        {!collapsed && (
          <span className="text-sm font-semibold tracking-tight truncate">
            Geoinfotech OPS
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 space-y-0.5 px-2">
        {filteredItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors duration-150 ${
                isActive
                  ? 'bg-white/10 text-white font-medium'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <item.icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center py-3 border-t border-white/10 text-white/40 hover:text-white transition-colors"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}
