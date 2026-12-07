import React, { useState } from 'react';
import { Profile } from './supabaseClient';
import {
  Home,
  User,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  Bell,
  Mail,
  Search,
  Bookmark,
  Settings,
} from 'lucide-react';

interface NavDrawerProps {
  profile: Profile | null;
  currentUserId: string;
  view: string;
  selectedUserId: string | null;
  isStaff: boolean;
  onNavigate: (newView: any) => void;
  onOpenOwnProfile: () => void;
  onLogout: () => void;
}

export default function NavDrawer({
  profile,
  currentUserId,
  view,
  selectedUserId,
  isStaff,
  onNavigate,
  onOpenOwnProfile,
  onLogout,
}: NavDrawerProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // 🚀 ADD FUTURE BUTTONS RIGHT HERE!
  // Any item added to this list automatically works on both Desktop & Mobile.
  const navItems = [
    {
      id: 'feed',
      label: 'Home',
      icon: <Home size={22} />,
      active: view === 'feed',
      onClick: () => onNavigate('feed'),
      visible: true,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User size={22} />,
      active: view === 'profile' && selectedUserId === currentUserId,
      onClick: onOpenOwnProfile,
      visible: true,
    },
    {
      id: 'admin',
      label: 'Staff Panel',
      icon: <ShieldAlert size={22} />,
      active: view === 'admin',
      onClick: () => onNavigate('admin'),
      visible: isStaff,
    },
    // Future-ready placeholders (Set visible: true when you build their pages!)
    {
      id: 'explore',
      label: 'Explore',
      icon: <Search size={22} />,
      active: view === 'explore',
      onClick: () => alert('Explore page coming soon!'),
      visible: false,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell size={22} />,
      active: view === 'notifications',
      onClick: () => alert('Notifications coming soon!'),
      visible: false,
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: <Mail size={22} />,
      active: view === 'messages',
      onClick: () => alert('Direct Messages coming soon!'),
      visible: false,
    },
    {
      id: 'bookmarks',
      label: 'Bookmarks',
      icon: <Bookmark size={22} />,
      active: view === 'bookmarks',
      onClick: () => alert('Bookmarks coming soon!'),
      visible: false,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings size={22} />,
      active: view === 'settings',
      onClick: () => alert('Settings coming soon!'),
      visible: false,
    },
  ];

  const handleItemClick = (action: () => void) => {
    action();
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Top Bar (Only visible on phones/narrow screens) */}
      <div className="mobile-topbar">
        <button
          className="drawer-toggle-btn"
          onClick={() => setMobileOpen(true)}
          aria-label="Open Navigation Menu"
        >
          <Menu size={24} />
        </button>
        <div className="logo" style={{ margin: 0, fontSize: '1.6rem', padding: 0 }}>
          Xyz
        </div>
        <div style={{ width: '36px' }} /> {/* Balances center title */}
      </div>

      {/* Dark Blur Backdrop when Mobile Drawer is Open */}
      {mobileOpen && (
        <div className="drawer-backdrop" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main Sidebar (Desktop) & Slide-Out Drawer (Mobile) */}
      <aside className={`sidebar drawer-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="drawer-header-row">
          <div className="logo" style={{ marginBottom: 0 }}>
            Xyz
          </div>
          <button
            className="drawer-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close Menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Scrollable Navigation Button List */}
        <nav className="drawer-nav-list">
          {navItems
            .filter((item) => item.visible)
            .map((item) => (
              <button
                key={item.id}
                className={`nav-btn ${item.active ? 'active' : ''}`}
                onClick={() => handleItemClick(item.onClick)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
        </nav>

        {/* Pinned Bottom Account Card */}
        <div className="drawer-footer">
          <div
            className="username"
            onClick={() => handleItemClick(onOpenOwnProfile)}
            style={{ cursor: 'pointer' }}
            title="View your profile"
          >
            @{profile?.username}
            {profile?.role !== 'user' && (
              <span className={`badge badge-${profile?.role}`}>{profile?.role}</span>
            )}
          </div>

          <button
            className="nav-btn"
            style={{ fontSize: '0.95rem', padding: '10px 8px', color: '#f4212e', marginTop: '6px' }}
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
