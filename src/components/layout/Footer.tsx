import React from 'react';
import { AppView } from '../../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onScrollTo3D: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onScrollTo3D }) => {
  return (
    <footer className="bg-[#0D1B2A] text-[#F8F6F1] border-t border-[#C5A265]/25 mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="font-display text-3xl text-[#F8F6F1] tracking-tight">Blissful Abodes</p>
            <p className="mt-4 text-sm text-[#E5D5B5]/80 max-w-sm leading-relaxed">
              A curated portfolio of architectural luxury residences paired with interactive 3D room previews and 360-degree interior tours.
            </p>
            <p className="mt-5 text-xs text-[#C5A265]">
              Demonstration Prototype · All rates, availability, and bookings are simulated locally with no real payments processed.
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-7">
            <p className="text-xs font-semibold text-[#C5A265] mb-4">Explore</p>
            <ul className="space-y-2.5 text-sm text-[#F8F6F1]/80">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-[#E5D5B5] cursor-pointer">
                  Collections
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('listings')} className="hover:text-[#E5D5B5] cursor-pointer">
                  All Residences
                </button>
              </li>
              <li>
                <button onClick={onScrollTo3D} className="hover:text-[#E5D5B5] cursor-pointer">
                  3D Suite Studio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('wishlist')} className="hover:text-[#E5D5B5] cursor-pointer">
                  Saved Wishlist
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-semibold text-[#C5A265] mb-4">Guest Services</p>
            <ul className="space-y-2.5 text-sm text-[#F8F6F1]/80">
              <li>
                <button onClick={() => onNavigate('account')} className="hover:text-[#E5D5B5] cursor-pointer">
                  My Reservations
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-[#E5D5B5] cursor-pointer">
                  Admin Console
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-semibold text-[#C5A265] mb-4">Concierge Desk</p>
            <p className="text-sm text-[#F8F6F1]/80">concierge@blissfulabodes.demo</p>
            <p className="text-sm text-[#F8F6F1]/65 mt-1 tabular-nums">+41 22 518 09 40</p>
            <p className="text-xs text-[#E5D5B5]/65 mt-3">Geneva · Ravello · Kyoto · Zermatt</p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F6F1]/60">
          <p>© {new Date().getFullYear()} Blissful Abodes. Interactive demonstration only.</p>
          <p>Sample data persisted in your browser storage.</p>
        </div>
      </div>
    </footer>
  );
};
