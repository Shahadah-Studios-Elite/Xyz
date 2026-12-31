import React, { useState } from 'react';
import { Profile } from './supabaseClient';
import { Home, User, ShieldAlert, LogOut, Menu, X, Bell, Search, Mail, Bookmark, Camera } from 'lucide-react';
import ThemeSwitcher from './compnents/ThemeSwitcher';

interface NavDrawerProps {
  profile: Profile | null;
  currentUserId: string;
  view: string;
  selectedUserId: string | null;
  isStaff: boolean;
  unreadCount: number;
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
  unreadCount,
  onNavigate,
  onOpenOwnProfile,
  onLogout,
}: NavDrawerProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      id: 'feed',
      label: 'Home',
      icon: <Home size={22} />,
      active: view === 'feed',
      onClick: () => onNavigate('feed'),
      visible: true,
      badge: 0,
    },
    {
      id: 'pics',
      label: 'XyzPics',
      icon: <Camera size={22} />,
      active: view === 'pics',
      onClick: () => onNavigate('pics'),
      visible: true,
      badge: 0,
    },
    {
      id: 'explore',
      label: 'Explore',
      icon: <Search size={22} />,
      active: view === 'explore',
      onClick: () => onNavigate('explore'),
      visible: true,
      badge: 0,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell size={22} />,
      active: view === 'notifications',
      onClick: () => onNavigate('notifications'),
      visible: true,
      badge: unreadCount,
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: <Mail size={22} />,
      active: view === 'messages',
      onClick: () => onNavigate('messages'),
      visible: true,
      badge: 0,
    },
    {
      id: 'bookmarks',
      label: 'Bookmarks',
      icon: <Bookmark size={22} />,
      active: view === 'bookmarks',
      onClick: () => onNavigate('bookmarks'),
      visible: true,
      badge: 0,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User size={22} />,
      active: view === 'profile' && selectedUserId === currentUserId,
      onClick: onOpenOwnProfile,
      visible: true,
      badge: 0,
    },
    {
      id: 'admin',
      label: 'Staff Panel',
      icon: <ShieldAlert size={22} />,
      active: view === 'admin',
      onClick: () => onNavigate('admin'),
      visible: isStaff,
      badge: 0,
    },
  ];
  const handleItemClick = (action: () => void) => {
    action();
    setMobileOpen(false);
  };

  return (
    <>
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
        <div style={{ width: '36px' }} />
      </div>

      {mobileOpen && (
        <div className="drawer-backdrop" onClick={() => setMobileOpen(false)} />
      )}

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

        <nav className="drawer-nav-list">
          {navItems
            .filter((item) => item.visible)
            .map((item) => (
              <button
                key={item.id}
                className={`nav-btn ${item.active ? 'active' : ''}`}
                onClick={() => handleItemClick(item.onClick)}
                style={{ justifyContent: 'space-between' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="notif-pill">{item.badge}</span>
                )}
              </button>
            ))}
         <ThemeSwitcher />
        </nav>

        <div className="drawer-footer">
          <div
            className="username"
            onClick={() => handleItemClick(onOpenOwnProfile)}
            style={{ cursor: 'pointer' }}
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
