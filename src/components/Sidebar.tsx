import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Building2,
  TrendingUp,
  Search,
  FileText,
  BarChart3,
  Bot
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const navigationItems = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: Home,
      description: 'Overview and summary'
    },
    {
      path: '/carriers',
      label: 'Carriers',
      icon: Building2,
      description: 'Insurance carrier list'
    },
    {
      path: '/myga-rates',
      label: 'MYGA Rates',
      icon: TrendingUp,
      description: 'Multi-Year Guaranteed Annuities'
    },
    {
      path: '/annuity-search',
      label: 'Search Annuities',
      icon: Search,
      description: 'Find annuity products'
    },
    {
      path: '/annuity-details',
      label: 'Annuity Details',
      icon: FileText,
      description: 'Detailed product information'
    },
    {
      path: '/ai-copilot',
      label: 'AI Copilot',
      icon: Bot,
      description: 'AI-powered data insights'
    }
  ];

  return (
    <div className="w-64 shadow-lg" style={{
      backgroundColor: 'var(--bg-card)',
      borderRight: '1px solid var(--border-primary)'
    }}>
      {/* Logo/Brand */}
      <div className="p-6" style={{ borderBottom: '1px solid var(--border-primary)' }}>
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-8 h-8" style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>ARW API</h2>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Data Explorer</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6 pb-6">
        <div className="px-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-3 py-3 mb-1 rounded-lg transition-colors group ${
                    isActive
                      ? 'border-r-2'
                      : 'hover:bg-opacity-50'
                  }`
                }
                style={({ isActive }) => ({
                  backgroundColor: isActive ? 'var(--bg-accent)' : 'transparent',
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  borderRightColor: isActive ? 'var(--accent-primary)' : 'transparent'
                })}
              >
                <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {item.label}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                    {item.description}
                  </div>
                </div>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;