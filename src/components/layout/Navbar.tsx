import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView, UserAccount } from '../../types';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  user: UserAccount | null;
  wishlistCount: number;
  onOpenAuth: () => void;
  onScrollTo3D: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  user,
  wishlistCount,
  onOpenAuth,
  onScrollTo3D,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; active: boolean; action: () => void }[] = [
    {
      label: 'Collections',
      active: currentView === 'home',
      action: () => onNavigate('home'),
    },
    {
      label: 'Residences',
      active: currentView === 'listings' || currentView === 'hotel-detail',
      action: () => onNavigate('listings'),
    },
    {
      label: '3D Suites',
      active: false,
      action: onScrollTo3D,
    },
    {
      label: wishlistCount > 0 ? `Wishlist (${wishlistCount})` : 'Wishlist',
      active: currentView === 'wishlist',
      action: () => onNavigate('wishlist'),
    },
    {
      label: 'Admin',
      active: currentView === 'admin',
      action: () => onNavigate('admin'),
    },
  ];

  const handleNav = (action: () => void) => {
    setMobileOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F8F6F1]/96 border-b border-[#E2DACB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          onClick={() => handleNav(() => onNavigate('home'))}
          className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#0D1B2A] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#9F7D41] transition-colors"
        >
          Blissful Abodes
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNav(item.action)}
              className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                item.active ? 'text-[#0D1B2A]' : 'text-[#243B53] hover:text-[#0D1B2A]'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 right-0 -bottom-0.5 h-px bg-[#C5A265] transition-transform duration-200 origin-left ${
                  item.active ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => {
              if (user) {
                onNavigate('account');
              } else {
                onOpenAuth();
              }
            }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? user.name.split(' ')[0] : 'Sign In'}
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#0D1B2A] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FDFCFA] border-t border-[#E2DACB] px-5 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNav(item.action)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                item.active ? 'bg-[#EFEAE0] text-[#0D1B2A]' : 'text-[#243B53] hover:bg-[#EFEAE0]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E2DACB] mt-2">
            <button
              onClick={() => {
                setMobileOpen(false);
                if (user) onNavigate('account');
                else onOpenAuth();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#0D1B2A] text-[#F8F6F1] text-sm font-semibold cursor-pointer"
            >
              {user ? `Account (${user.name})` : 'Sign In'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
