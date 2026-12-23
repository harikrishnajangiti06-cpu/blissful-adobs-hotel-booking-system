import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Heart, MapPin, Search, Users, Star, Eye, Box } from 'lucide-react';
import {
  CollectionCategory,
  Hotel,
  Review,
  SearchCriteria,
  SuiteThemeId,
  TourMode,
} from '../../types';
import { ASSETS, formatCurrency } from '../../data/hotels';
import { LuxuryImage } from '../ui/LuxuryImage';
import { RoomViewport3D } from '../three/RoomViewport3D';

interface HomeViewProps {
  hotels: Hotel[];
  reviews: Review[];
  wishlist: string[];
  search: SearchCriteria;
  onUpdateSearch: (next: SearchCriteria) => void;
  onSearchSubmit: () => void;
  onSelectHotel: (hotelId: string) => void;
  onToggleWishlist: (hotelId: string) => void;
  onLaunchTour: (hotel: Hotel, mode: TourMode, theme?: SuiteThemeId) => void;
  onBookRoom: (hotelId: string, roomId: string) => void;
}

const STUDIO_SHOWCASE_SUITES: {
  label: string;
  hotelId: string;
  roomId: string;
  location: string;
  price: number;
  theme: SuiteThemeId;
}[] = [
  {
    label: 'Belvedere Horizon Suite',
    hotelId: 'villa-aurelia-amalfi',
    roomId: 'aurelia-belvedere',
    location: 'Ravello, Amalfi Coast',
    price: 780,
    theme: 'amalfi-limestone',
  },
  {
    label: 'Hinoki Courtyard Suite',
    hotelId: 'kuro-sanctuary-kyoto',
    roomId: 'kyoto-hinoki-garden',
    location: 'Higashiyama, Kyoto',
    price: 920,
    theme: 'kyoto-hinoki',
  },
  {
    label: 'Summit Glass Suite',
    hotelId: 'alpen-kron-zermatt',
    roomId: 'kron-alpine-loft',
    location: 'Zermatt, Valais Alps',
    price: 860,
    theme: 'alpine-stone',
  },
  {
    label: 'Horizon Overwater Villa',
    hotelId: 'solis-atoll-maldives',
    roomId: 'solis-reef-villa',
    location: 'Noonu Atoll, Maldives',
    price: 1250,
    theme: 'ivory-navy',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  hotels,
  reviews,
  wishlist,
  search,
  onUpdateSearch,
  onSearchSubmit,
  onSelectHotel,
  onToggleWishlist,
  onLaunchTour,
  onBookRoom,
}) => {
  const [studioIdx, setStudioIdx] = useState(0);
  const featuredHotels = hotels.filter((h) => h.featured).slice(0, 4);
  const showcaseSuite = STUDIO_SHOWCASE_SUITES[studioIdx];
  const liveShowcaseHotel = hotels.find((h) => h.id === showcaseSuite.hotelId) || hotels[0];
  const liveShowcaseRoom =
    liveShowcaseHotel?.rooms.find((r) => r.id === showcaseSuite.roomId) || liveShowcaseHotel?.rooms[0];

  const categories: CollectionCategory[] = ['All', 'Coastal', 'Sanctuary', 'Alpine', 'Overwater'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <div>
      {/* Cinematic Hero */}
      <section className="relative w-full min-h-[78vh] max-h-[820px] flex flex-col justify-end overflow-hidden bg-[#0D1B2A]">
        <motion.div
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <LuxuryImage
            src={ASSETS.heroLobby}
            alt="Twilight infinity pool pavilion framed by pale ivory travertine colonnades"
            className="w-full h-full object-cover"
            priority
          />
        </motion.div>

        {/* Measured Contrast Scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0D1B2A]/92 via-[#0D1B2A]/42 to-[#0D1B2A]/22"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-24 pb-16 sm:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <p className="text-xs sm:text-sm font-medium text-[#E5D5B5] tracking-wide mb-4">
              Curated Residences · Interactive 3D &amp; 360° Suite Tours
            </p>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-[68px] font-medium leading-[1.06] text-[#F8F6F1] tracking-tight">
              Architecture shaped for stillness and twilight light.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#F8F6F1]/82 max-w-xl leading-relaxed">
              Step inside six private coastal, alpine, and sanctuary residences in full interactive 3D before reserving your stay.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={onSearchSubmit}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#C5A265] hover:bg-[#E5D5B5] text-[#0D1B2A] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Residences
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const el = document.getElementById('suite-studio');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#F8F6F1]/40 text-[#F8F6F1] hover:bg-[#F8F6F1]/10 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Box className="w-4 h-4 text-[#E5D5B5]" />
                Inspect 3D Suites
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search Bar Strip */}
      <section className="relative z-20 max-w-7xl mx-auto px-5 sm:px-8 -mt-8 sm:-mt-10">
        <form
          onSubmit={handleSubmit}
          className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl p-4 sm:p-5 shadow-xl shadow-[#0D1B2A]/8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-end">
            <div className="md:col-span-4">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#243B53] mb-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#9F7D41]" />
                Destination or Residence
              </label>
              <input
                type="text"
                value={search.destination}
                onChange={(e) => onUpdateSearch({ ...search, destination: e.target.value })}
                placeholder="Amalfi, Kyoto, Zermatt, Maldives..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] placeholder:text-[#243B53]/50 focus:border-[#C5A265]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#243B53] mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#9F7D41]" />
                Check-In
              </label>
              <input
                type="date"
                value={search.checkIn}
                onChange={(e) => onUpdateSearch({ ...search, checkIn: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] tabular-nums focus:border-[#C5A265]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#243B53] mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#9F7D41]" />
                Check-Out
              </label>
              <input
                type="date"
                value={search.checkOut}
                min={search.checkIn}
                onChange={(e) => onUpdateSearch({ ...search, checkOut: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] tabular-nums focus:border-[#C5A265]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#243B53] mb-1.5">
                <Users className="w-3.5 h-3.5 text-[#9F7D41]" />
                Guests
              </label>
              <select
                value={search.guests}
                onChange={(e) => onUpdateSearch({ ...search, guests: Number(e.target.value) })}
                className="w-full px-3 py-2.5 rounded-lg bg-[#F8F6F1] border border-[#E2DACB] text-sm text-[#0D1B2A] tabular-nums focus:border-[#C5A265]"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4 text-[#C5A265]" />
                Search Stays
              </button>
            </div>
          </div>

          {/* Quick interactive category filter buttons */}
          <div className="mt-4 pt-3.5 border-t border-[#E2DACB]/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onUpdateSearch({ ...search, category: cat });
                    onSearchSubmit();
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    search.category === cat
                      ? 'bg-[#0D1B2A] text-[#E5D5B5]'
                      : 'text-[#243B53] hover:bg-[#EFEAE0]'
                  }`}
                >
                  {cat === 'All' ? 'All Collections' : cat}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#243B53]/70">
              Demonstration rates · Free flexible cancellation included
            </p>
          </div>
        </form>
      </section>

      {/* Featured Residences (Asymmetric Editorial Bento) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-20 sm:pt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E2DACB]">
          <div>
            <p className="text-xs font-medium text-[#9F7D41] mb-2">01. Signature Collection</p>
            <h2 className="font-display text-3xl sm:text-5xl text-[#0D1B2A] tracking-tight">
              Residences of quiet distinction
            </h2>
          </div>
          <button
            onClick={onSearchSubmit}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D1B2A] hover:text-[#9F7D41] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            View all {hotels.length} properties
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-7">
          {featuredHotels.map((hotel, idx) => {
            const isLarge = idx === 0 || idx === 3;
            const saved = wishlist.includes(hotel.id);
            return (
              <motion.article
                key={hotel.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className={`${
                  isLarge ? 'md:col-span-7' : 'md:col-span-5'
                } group bg-[#FDFCFA] border border-[#E2DACB] rounded-xl overflow-hidden flex flex-col`}
              >
                <div className="relative overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-[#0D1B2A]">
                  <LuxuryImage
                    src={hotel.heroImage}
                    alt={`${hotel.name} in ${hotel.location}`}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 cursor-pointer"
                  />
                  <div
                    onClick={() => onSelectHotel(hotel.id)}
                    className="absolute inset-0 cursor-pointer bg-gradient-to-t from-[#0D1B2A]/45 via-transparent to-transparent"
                  />
                  <button
                    onClick={() => onToggleWishlist(hotel.id)}
                    aria-label={saved ? `Remove ${hotel.name} from wishlist` : `Save ${hotel.name} to wishlist`}
                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FDFCFA]/92 hover:bg-[#FDFCFA] flex items-center justify-center text-[#0D1B2A] transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${saved ? 'fill-[#C5A265] text-[#C5A265]' : 'text-[#0D1B2A]'}`}
                    />
                  </button>
                  <button
                    onClick={() => onLaunchTour(hotel, '360-tour', hotel.rooms[0]?.suiteTheme)}
                    className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1B2A]/88 hover:bg-[#0D1B2A] text-[#F8F6F1] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#C5A265]" />
                    360° Tour
                  </button>
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#243B53]/75 mb-2">
                      <span>{hotel.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{hotel.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[#0D1B2A] font-medium">
                        <Star className="w-3 h-3 fill-[#C5A265] text-[#C5A265]" />
                        {hotel.rating.toFixed(1)}
                      </span>
                    </div>
                    <h3
                      onClick={() => onSelectHotel(hotel.id)}
                      className="font-display text-2xl sm:text-3xl text-[#0D1B2A] hover:text-[#9F7D41] transition-colors cursor-pointer"
                    >
                      {hotel.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#243B53]/85 leading-relaxed">{hotel.tagline}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E2DACB]/80 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-[#243B53]/65 block">From</span>
                      <span className="font-mono text-base font-medium text-[#0D1B2A] tabular-nums">
                        {formatCurrency(hotel.startingPrice)}
                      </span>
                      <span className="text-xs text-[#243B53]/70"> / night</span>
                    </div>
                    <button
                      onClick={() => onSelectHotel(hotel.id)}
                      className="px-4 py-2 rounded-lg border border-[#0D1B2A] text-xs font-semibold text-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#F8F6F1] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View Suites
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Interactive 3D Suite & 360° Tour Showcase */}
      <section id="suite-studio" className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#9F7D41] mb-2">02. Interactive Spatial Studio</p>
            <h2 className="font-display text-3xl sm:text-5xl text-[#0D1B2A] tracking-tight">
              Walk inside every suite in real-time 3D
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#243B53]/85 leading-relaxed">
              Orbit the architectural cutaway model or step inside for a 360-degree interior view. Adjust lighting from morning sun to candlelight and inspect suite finishes live.
            </p>
          </div>
          {liveShowcaseHotel && liveShowcaseRoom && (
            <button
              onClick={() => onBookRoom(liveShowcaseHotel.id, liveShowcaseRoom.id)}
              className="self-start lg:self-auto px-6 py-3 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Reserve {liveShowcaseRoom.name.split(' ')[0]} · {formatCurrency(liveShowcaseRoom.basePrice)}/nt
            </button>
          )}
        </div>

        {/* Suite selector tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4">
          {STUDIO_SHOWCASE_SUITES.map((item, idx) => (
            <button
              key={item.roomId}
              onClick={() => setStudioIdx(idx)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                studioIdx === idx
                  ? 'bg-[#0D1B2A] text-[#E5D5B5] border-[#0D1B2A]'
                  : 'bg-[#FDFCFA] text-[#243B53] border-[#E2DACB] hover:border-[#C5A265]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Real Three.js 3D & 360 Viewport */}
        <RoomViewport3D
          initialTheme={showcaseSuite.theme}
          initialMode="3d-preview"
          suiteLabel={showcaseSuite.label}
          heightClass="h-[520px] sm:h-[600px]"
          showExpand
          onExpand={() =>
            liveShowcaseHotel && onLaunchTour(liveShowcaseHotel, '360-tour', showcaseSuite.theme)
          }
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#243B53]/75 px-1">
          <span>
            Showing {showcaseSuite.label} · {showcaseSuite.location}
          </span>
          <span>Click any labeled room zone to glide the camera into focus</span>
        </div>
      </section>

      {/* Guest Reflections */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-24">
        <div className="pb-8 border-b border-[#E2DACB]">
          <p className="text-xs font-medium text-[#9F7D41] mb-2">03. Guest Reflections</p>
          <h2 className="font-display text-3xl sm:text-4xl text-[#0D1B2A] tracking-tight">
            Notes from recent stays
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.slice(0, 3).map((rev) => {
            const hotel = hotels.find((h) => h.id === rev.hotelId);
            return (
              <div key={rev.id} className="flex flex-col justify-between pb-6 border-b border-[#E2DACB] md:border-b-0">
                <div>
                  <div className="flex items-center gap-1 text-[#C5A265] mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#C5A265]" />
                    ))}
                  </div>
                  <h3 className="font-display text-2xl text-[#0D1B2A] mb-2">{rev.title}</h3>
                  <p className="text-sm text-[#243B53]/85 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                </div>

                <div className="mt-6 text-xs text-[#243B53]/75">
                  <p className="font-semibold text-[#0D1B2A]">{rev.author}</p>
                  <p className="mt-0.5">
                    {rev.origin} · {hotel?.name || 'Blissful Abodes'} · {rev.roomName}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
