import React from 'react';
import { Eye, Heart, Star } from 'lucide-react';
import { Hotel, SuiteThemeId, TourMode } from '../../types';
import { formatCurrency } from '../../data/hotels';
import { LuxuryImage } from '../ui/LuxuryImage';

interface WishlistViewProps {
  hotels: Hotel[];
  wishlist: string[];
  onToggleWishlist: (hotelId: string) => void;
  onSelectHotel: (hotelId: string) => void;
  onLaunchTour: (hotel: Hotel, mode: TourMode, theme?: SuiteThemeId) => void;
  onExploreAll: () => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  hotels,
  wishlist,
  onToggleWishlist,
  onSelectHotel,
  onLaunchTour,
  onExploreAll,
}) => {
  const savedHotels = hotels.filter((h) => wishlist.includes(h.id));

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-20">
      <div className="pb-8 border-b border-[#E2DACB]">
        <p className="text-xs font-medium text-[#9F7D41] mb-2">Personal Collection</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#0D1B2A] tracking-tight">
          Saved Wishlist
        </h1>
        <p className="mt-2 text-sm text-[#243B53]/80 tabular-nums">
          {savedHotels.length} {savedHotels.length === 1 ? 'residence' : 'residences'} saved locally in your browser
        </p>
      </div>

      {savedHotels.length === 0 ? (
        <div className="mt-14 py-20 px-6 text-center bg-[#FDFCFA] border border-[#E2DACB] rounded-xl">
          <Heart className="w-8 h-8 text-[#C5A265] mx-auto mb-3" />
          <h2 className="font-display text-3xl text-[#0D1B2A]">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-[#243B53]/80 max-w-md mx-auto">
            Select the heart icon on any residence to keep your favorite sanctuaries ready for comparison and 3D tours.
          </p>
          <button
            onClick={onExploreAll}
            className="mt-6 px-6 py-2.5 rounded-lg bg-[#0D1B2A] text-[#F8F6F1] text-xs font-semibold cursor-pointer"
          >
            Explore Residences
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {savedHotels.map((hotel) => (
            <article
              key={hotel.id}
              className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[#0D1B2A]">
                <LuxuryImage
                  src={hotel.heroImage}
                  alt={hotel.name}
                  className="w-full h-full object-cover cursor-pointer"
                />
                <div
                  onClick={() => onSelectHotel(hotel.id)}
                  className="absolute inset-0 cursor-pointer bg-gradient-to-t from-[#0D1B2A]/40 via-transparent to-transparent"
                />
                <button
                  onClick={() => onToggleWishlist(hotel.id)}
                  aria-label={`Remove ${hotel.name} from wishlist`}
                  className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FDFCFA]/92 flex items-center justify-center cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-[#C5A265] text-[#C5A265]" />
                </button>
                <button
                  onClick={() => onLaunchTour(hotel, '360-tour', hotel.rooms[0]?.suiteTheme)}
                  className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0D1B2A]/88 text-[#F8F6F1] text-xs font-medium cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#C5A265]" />
                  360° Tour
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#243B53]/75 mb-1.5">
                    <span>{hotel.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 tabular-nums text-[#0D1B2A] font-medium">
                      <Star className="w-3 h-3 fill-[#C5A265] text-[#C5A265]" />
                      {hotel.rating.toFixed(1)}
                    </span>
                  </div>
                  <h2
                    onClick={() => onSelectHotel(hotel.id)}
                    className="font-display text-2xl text-[#0D1B2A] hover:text-[#9F7D41] cursor-pointer"
                  >
                    {hotel.name}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#243B53]/80">{hotel.tagline}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E2DACB]/80 flex items-center justify-between gap-3">
                  <span className="font-mono text-base font-medium text-[#0D1B2A] tabular-nums">
                    {formatCurrency(Math.min(...hotel.rooms.map((r) => r.basePrice)))}
                    <span className="font-sans text-xs font-normal text-[#243B53]/70"> / nt</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggleWishlist(hotel.id)}
                      className="px-3 py-1.5 rounded-lg text-xs text-[#243B53] hover:text-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                    <button
                      onClick={() => onSelectHotel(hotel.id)}
                      className="px-4 py-1.5 rounded-lg bg-[#0D1B2A] text-[#F8F6F1] text-xs font-semibold cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
