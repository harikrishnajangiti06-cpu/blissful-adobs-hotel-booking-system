import React, { useMemo, useState } from 'react';
import { Calendar, Eye, Heart, MapPin, Search, Star, Users, RotateCcw } from 'lucide-react';
import { CollectionCategory, Hotel, SearchCriteria, SuiteThemeId, TourMode } from '../../types';
import { calculateNights, formatCurrency } from '../../data/hotels';
import { LuxuryImage } from '../ui/LuxuryImage';

interface ListingsViewProps {
  hotels: Hotel[];
  search: SearchCriteria;
  wishlist: string[];
  onUpdateSearch: (next: SearchCriteria) => void;
  onSelectHotel: (hotelId: string) => void;
  onToggleWishlist: (hotelId: string) => void;
  onLaunchTour: (hotel: Hotel, mode: TourMode, theme?: SuiteThemeId) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

export const ListingsView: React.FC<ListingsViewProps> = ({
  hotels,
  search,
  wishlist,
  onUpdateSearch,
  onSelectHotel,
  onToggleWishlist,
  onLaunchTour,
}) => {
  const [maxPrice, setMaxPrice] = useState(2000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlySoakingTub, setOnlySoakingTub] = useState(false);

  const nights = calculateNights(search.checkIn, search.checkOut);
  const categories: CollectionCategory[] = ['All', 'Coastal', 'Sanctuary', 'Alpine', 'Overwater'];

  const filtered = useMemo(() => {
    const q = search.destination.trim().toLowerCase();
    return hotels
      .filter((h) => {
        if (search.category !== 'All' && h.category !== search.category) return false;
        if (q) {
          const hay = `${h.name} ${h.location} ${h.country} ${h.region} ${h.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        const lowestPrice = Math.min(...h.rooms.map((r) => r.basePrice));
        if (lowestPrice > maxPrice) return false;
        if (h.rating < minRating) return false;
        const hasCapacity = h.rooms.some((r) => r.maxGuests >= search.guests && r.isAvailable);
        if (!hasCapacity) return false;
        if (onlySoakingTub && !h.rooms.some((r) => r.hasSoakingTub)) return false;
        return true;
      })
      .sort((a, b) => {
        const minA = Math.min(...a.rooms.map((r) => r.basePrice));
        const minB = Math.min(...b.rooms.map((r) => r.basePrice));
        if (sortBy === 'price-asc') return minA - minB;
        if (sortBy === 'price-desc') return minB - minA;
        if (sortBy === 'rating-desc') return b.rating - a.rating;
        return Number(b.featured) - Number(a.featured);
      });
  }, [hotels, search, maxPrice, minRating, sortBy, onlySoakingTub]);

  const resetFilters = () => {
    onUpdateSearch({ ...search, destination: '', category: 'All', guests: 2 });
    setMaxPrice(2000);
    setMinRating(0);
    setOnlySoakingTub(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-16">
      <div className="pb-8 border-b border-[#E2DACB]">
        <p className="text-xs font-medium text-[#9F7D41] mb-2">Portfolio Search</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#0D1B2A] tracking-tight">
          Curated Residences
        </h1>
        <p className="mt-2 text-sm text-[#243B53]/80 tabular-nums">
          Showing {filtered.length} of {hotels.length} properties · {nights} {nights === 1 ? 'night' : 'nights'} · {search.guests} {search.guests === 1 ? 'guest' : 'guests'}
        </p>
      </div>

      {/* Inline Search Controls */}
      <div className="mt-8 bg-[#FDFCFA] border border-[#E2DACB] rounded-xl p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#9F7D41] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search.destination}
              onChange={(e) => onUpdateSearch({ ...search, destination: e.target.value })}
              placeholder="Filter by city, country, or hotel..."
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] focus:border-[#C5A265]"
            />
          </div>
          <div className="md:col-span-3 relative">
            <Calendar className="w-4 h-4 text-[#9F7D41] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={search.checkIn}
              onChange={(e) => onUpdateSearch({ ...search, checkIn: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] tabular-nums"
            />
          </div>
          <div className="md:col-span-3 relative">
            <Calendar className="w-4 h-4 text-[#9F7D41] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={search.checkOut}
              min={search.checkIn}
              onChange={(e) => onUpdateSearch({ ...search, checkOut: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] tabular-nums"
            />
          </div>
          <div className="md:col-span-2 relative">
            <Users className="w-4 h-4 text-[#9F7D41] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={search.guests}
              onChange={(e) => onUpdateSearch({ ...search, guests: Number(e.target.value) })}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] tabular-nums"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-4 pt-4 border-t border-[#E2DACB]/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => onUpdateSearch({ ...search, category: cat })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  search.category === cat
                    ? 'bg-[#0D1B2A] text-[#E5D5B5]'
                    : 'text-[#243B53] hover:bg-[#EFEAE0]'
                }`}
              >
                {cat === 'All' ? 'All' : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 text-[#243B53]">
              <span className="whitespace-nowrap tabular-nums">Max {formatCurrency(maxPrice)}</span>
              <input
                type="range"
                min={650}
                max={2000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-[#C5A265] w-24"
              />
            </label>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-md bg-[#F8F6F1] border border-[#E2DACB] text-xs text-[#0D1B2A]"
            >
              <option value={0}>Any rating</option>
              <option value={4.8}>4.8+ Rating</option>
              <option value={4.9}>4.9+ Rating</option>
            </select>

            <label className="flex items-center gap-1.5 text-[#243B53] cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={onlySoakingTub}
                onChange={(e) => setOnlySoakingTub(e.target.checked)}
                className="accent-[#C5A265]"
              />
              Soaking Tub
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-2.5 py-1.5 rounded-md bg-[#F8F6F1] border border-[#E2DACB] text-xs text-[#0D1B2A]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="mt-16 text-center py-20 px-6 bg-[#FDFCFA] border border-[#E2DACB] rounded-xl">
          <MapPin className="w-8 h-8 text-[#C5A265] mx-auto mb-3" />
          <h2 className="font-display text-3xl text-[#0D1B2A]">No matching residences</h2>
          <p className="mt-2 text-sm text-[#243B53]/80 max-w-md mx-auto">
            Try adjusting your destination keywords, nightly rate ceiling, or guest count to view available sanctuaries.
          </p>
          <button
            onClick={resetFilters}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D1B2A] text-[#F8F6F1] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((hotel) => {
            const saved = wishlist.includes(hotel.id);
            const lowestPrice = Math.min(...hotel.rooms.map((r) => r.basePrice));
            const availableRoomsCount = hotel.rooms.filter(
              (r) => r.isAvailable && r.availableUnits > 0 && r.maxGuests >= search.guests
            ).length;

            return (
              <article
                key={hotel.id}
                className="group bg-[#FDFCFA] border border-[#E2DACB] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[#0D1B2A] overflow-hidden">
                  <LuxuryImage
                    src={hotel.heroImage}
                    alt={`${hotel.name} — ${hotel.location}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 cursor-pointer"
                  />
                  <div
                    onClick={() => onSelectHotel(hotel.id)}
                    className="absolute inset-0 cursor-pointer bg-gradient-to-t from-[#0D1B2A]/45 via-transparent to-transparent"
                  />
                  <button
                    onClick={() => onToggleWishlist(hotel.id)}
                    aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FDFCFA]/92 flex items-center justify-center cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${saved ? 'fill-[#C5A265] text-[#C5A265]' : 'text-[#0D1B2A]'}`} />
                  </button>
                  <button
                    onClick={() => onLaunchTour(hotel, '3d-preview', hotel.rooms[0]?.suiteTheme)}
                    className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0D1B2A]/88 text-[#F8F6F1] text-xs font-medium hover:bg-[#0D1B2A] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#C5A265]" />
                    3D Tour
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between">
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
                      className="font-display text-2xl text-[#0D1B2A] hover:text-[#9F7D41] cursor-pointer transition-colors"
                    >
                      {hotel.name}
                    </h2>
                    <p className="mt-1.5 text-xs text-[#243B53]/80 leading-relaxed">{hotel.tagline}</p>
                    <p className="mt-3 text-xs text-[#9F7D41] tabular-nums">
                      {availableRoomsCount} {availableRoomsCount === 1 ? 'suite type' : 'suite types'} available for selected dates
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E2DACB]/80 flex items-end justify-between gap-3">
                    <div>
                      <span className="block text-[11px] text-[#243B53]/65 tabular-nums">
                        {formatCurrency(lowestPrice * nights)} total ({nights}n)
                      </span>
                      <span className="font-mono text-base font-medium text-[#0D1B2A] tabular-nums">
                        {formatCurrency(lowestPrice)}
                      </span>
                      <span className="text-xs text-[#243B53]/70"> / night</span>
                    </div>
                    <button
                      onClick={() => onSelectHotel(hotel.id)}
                      className="px-4 py-2 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Explore
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
