import React, { useState } from 'react';
import {
  ArrowLeft,
  Box,
  Check,
  Eye,
  Heart,
  Image as ImageIcon,
  Maximize2,
  Star,
  Users,
} from 'lucide-react';
import { Hotel, Review, Room, SearchCriteria, SuiteThemeId, TourMode, UserAccount } from '../../types';
import { calculateNights, formatCurrency, formatDateShort } from '../../data/hotels';
import { LuxuryImage } from '../ui/LuxuryImage';
import { RoomViewport3D } from '../three/RoomViewport3D';
import { GalleryModal } from '../modals/GalleryModal';

interface HotelDetailViewProps {
  hotel: Hotel;
  reviews: Review[];
  wishlist: string[];
  search: SearchCriteria;
  user: UserAccount | null;
  onBack: () => void;
  onToggleWishlist: (hotelId: string) => void;
  onReserveRoom: (hotel: Hotel, room: Room) => void;
  onLaunchTour: (hotel: Hotel, mode: TourMode, theme?: SuiteThemeId, roomName?: string) => void;
  onAddReview: (review: Omit<Review, 'id' | 'date' | 'verified'>) => void;
}

export const HotelDetailView: React.FC<HotelDetailViewProps> = ({
  hotel,
  reviews,
  wishlist,
  search,
  user,
  onBack,
  onToggleWishlist,
  onReserveRoom,
  onLaunchTour,
  onAddReview,
}) => {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [previewRoomId, setPreviewRoomId] = useState(hotel.rooms[0]?.id || '');

  // Review form state
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [author, setAuthor] = useState(user?.name || '');
  const [origin, setOrigin] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const hotelReviews = reviews.filter((r) => r.hotelId === hotel.id);
  const saved = wishlist.includes(hotel.id);
  const nights = calculateNights(search.checkIn, search.checkOut);
  const activeRoom = hotel.rooms.find((r) => r.id === previewRoomId) || hotel.rooms[0];

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !comment.trim()) {
      setReviewError('Please complete your name, review headline, and comment.');
      return;
    }
    setReviewError('');
    onAddReview({
      hotelId: hotel.id,
      author: author.trim(),
      origin: origin.trim() || 'Verified Guest',
      roomName: activeRoom?.name || hotel.rooms[0]?.name || 'Suite',
      rating,
      title: title.trim(),
      comment: comment.trim(),
    });
    setTitle('');
    setComment('');
    setReviewFormOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-20">
      {/* Back navigation */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#243B53] hover:text-[#0D1B2A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Residences
      </button>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E2DACB]">
        <div>
          <p className="text-xs text-[#9F7D41] mb-1.5">
            {hotel.location} · {hotel.country} · Est. {hotel.established}
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#0D1B2A] tracking-tight">
            {hotel.name}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[#243B53]">
            <span className="inline-flex items-center gap-1 text-[#0D1B2A] font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#C5A265] text-[#C5A265]" />
              {hotel.rating.toFixed(1)} ({hotelReviews.length + hotel.reviewCount} reviews)
            </span>
            <span aria-hidden="true">·</span>
            <span>Architecture by {hotel.architect}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Check-in {hotel.checkInTime} / Out {hotel.checkOutTime}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onToggleWishlist(hotel.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              saved
                ? 'border-[#C5A265] bg-[#C5A265]/12 text-[#0D1B2A]'
                : 'border-[#E2DACB] bg-[#FDFCFA] text-[#0D1B2A] hover:border-[#C5A265]'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-[#C5A265] text-[#C5A265]' : ''}`} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <button
            onClick={() => onLaunchTour(hotel, '360-tour', activeRoom?.suiteTheme, activeRoom?.name)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-4 h-4 text-[#C5A265]" />
            Launch 360° Tour
          </button>
        </div>
      </div>

      {/* Editorial Photo Gallery Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
        <button
          onClick={() => {
            setGalleryIdx(0);
            setGalleryOpen(true);
          }}
          className="md:col-span-8 relative rounded-xl overflow-hidden bg-[#0D1B2A] aspect-[16/10] cursor-pointer group"
        >
          <LuxuryImage
            src={hotel.gallery[0]?.url || hotel.heroImage}
            alt={hotel.gallery[0]?.caption || hotel.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B2A]/45 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1B2A]/85 text-[#F8F6F1] text-xs font-medium">
            <ImageIcon className="w-3.5 h-3.5 text-[#C5A265]" />
            View gallery ({hotel.gallery.length})
          </span>
        </button>

        <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3.5">
          {hotel.gallery.slice(1, 3).map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              onClick={() => {
                setGalleryIdx(i + 1);
                setGalleryOpen(true);
              }}
              className="relative rounded-xl overflow-hidden bg-[#0D1B2A] aspect-[16/10] md:aspect-auto md:h-full cursor-pointer group"
            >
              <LuxuryImage
                src={img.url}
                alt={img.caption}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Overview & Highlights */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E2DACB]">
        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl text-[#0D1B2A] mb-3">About the residence</h2>
          <p className="text-sm sm:text-base text-[#243B53]/90 leading-relaxed max-w-2xl">
            {hotel.description}
          </p>
          <ul className="mt-6 space-y-2.5">
            {hotel.highlights.map((hl) => (
              <li key={hl} className="flex items-start gap-2.5 text-sm text-[#0D1B2A]">
                <Check className="w-4 h-4 text-[#C5A265] mt-0.5 shrink-0" />
                <span>{hl}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <h3 className="font-display text-2xl text-[#0D1B2A] mb-4">Property Amenities</h3>
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-[#243B53]">
            {hotel.amenities.map((a) => (
              <div key={a} className="flex items-center gap-2 pb-2 border-b border-[#E2DACB]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C5A265]" aria-hidden="true" />
                <span>{a}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Embedded 3D Preview & 360° Room Tour */}
      <section className="mt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-[#9F7D41] mb-1">Interactive Suite Inspection</p>
            <h2 className="font-display text-3xl text-[#0D1B2A]">
              3D Preview &amp; 360° Room Tour
            </h2>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            {hotel.rooms.map((rm) => (
              <button
                key={rm.id}
                onClick={() => setPreviewRoomId(rm.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                  activeRoom?.id === rm.id
                    ? 'bg-[#0D1B2A] text-[#E5D5B5]'
                    : 'bg-[#FDFCFA] border border-[#E2DACB] text-[#243B53] hover:border-[#C5A265]'
                }`}
              >
                {rm.name}
              </button>
            ))}
          </div>
        </div>

        {activeRoom && (
          <RoomViewport3D
            initialTheme={activeRoom.suiteTheme}
            initialMode="3d-preview"
            suiteLabel={activeRoom.name}
            heightClass="h-[460px] sm:h-[520px]"
            showExpand
            onExpand={() => onLaunchTour(hotel, '360-tour', activeRoom.suiteTheme, activeRoom.name)}
          />
        )}
      </section>

      {/* Rooms & Suites List */}
      <section className="mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-6 border-b border-[#E2DACB]">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-[#0D1B2A]">Suites &amp; Availability</h2>
            <p className="text-xs text-[#243B53]/75 mt-1 tabular-nums">
              Rates shown for {formatDateShort(search.checkIn)} – {formatDateShort(search.checkOut)} ({nights}{' '}
              {nights === 1 ? 'night' : 'nights'})
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {hotel.rooms.map((room) => {
            const totalStay = room.basePrice * nights;
            const soldOut = !room.isAvailable || room.availableUnits <= 0;

            return (
              <div
                key={room.id}
                className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-4 relative aspect-[4/3] lg:aspect-auto bg-[#0D1B2A]">
                  <LuxuryImage
                    src={room.image}
                    alt={room.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => onLaunchTour(hotel, '3d-preview', room.suiteTheme, room.name)}
                    className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0D1B2A]/88 text-[#F8F6F1] text-xs font-medium cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5 text-[#C5A265]" />
                    Inspect 3D
                  </button>
                </div>

                <div className="lg:col-span-5 p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#9F7D41] mb-1">
                      {room.category} · {room.viewType}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#0D1B2A]">{room.name}</h3>
                    <p className="mt-2 text-sm text-[#243B53]/85 leading-relaxed">{room.description}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#0D1B2A]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Maximize2 className="w-3.5 h-3.5 text-[#9F7D41]" />
                        {room.sizeSqm} m²
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-[#9F7D41]" />
                        Up to {room.maxGuests}
                      </span>
                      <span>{room.bedType}</span>
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-[#243B53]/75">
                    {room.amenities.join(' · ')}
                  </p>
                </div>

                <div className="lg:col-span-3 p-6 bg-[#F8F6F1]/70 border-t lg:border-t-0 lg:border-l border-[#E2DACB] flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#243B53]/70">
                      {soldOut ? 'Currently unavailable' : `${room.availableUnits} remaining`}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-medium text-[#0D1B2A] tabular-nums">
                      {formatCurrency(room.basePrice)}
                      <span className="font-sans text-xs font-normal text-[#243B53]/70"> / night</span>
                    </p>
                    <p className="text-xs text-[#243B53]/75 mt-1 tabular-nums">
                      {formatCurrency(totalStay)} before taxes ({nights}n)
                    </p>
                  </div>

                  <div className="mt-6 space-y-2">
                    <button
                      disabled={soldOut}
                      onClick={() => onReserveRoom(hotel, room)}
                      className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        soldOut
                          ? 'bg-[#E2DACB] text-[#243B53]/60 cursor-not-allowed'
                          : 'bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] cursor-pointer'
                      }`}
                    >
                      {soldOut ? 'Sold Out' : 'Reserve Suite'}
                    </button>
                    <button
                      onClick={() => onLaunchTour(hotel, '360-tour', room.suiteTheme, room.name)}
                      className="w-full py-2 px-4 rounded-lg border border-[#E2DACB] hover:border-[#C5A265] text-xs font-medium text-[#0D1B2A] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      360° Interior Tour
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Guest Reviews */}
      <section className="mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DACB]">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-[#0D1B2A]">Guest Reviews</h2>
            <p className="text-xs text-[#243B53]/75 mt-1 tabular-nums">
              {hotel.rating.toFixed(1)} average rating across {hotelReviews.length + hotel.reviewCount} stays
            </p>
          </div>
          <button
            onClick={() => setReviewFormOpen((v) => !v)}
            className="self-start sm:self-auto px-4 py-2 rounded-lg border border-[#0D1B2A] text-xs font-semibold text-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#F8F6F1] transition-colors cursor-pointer whitespace-nowrap"
          >
            {reviewFormOpen ? 'Cancel Review' : 'Write a Review'}
          </button>
        </div>

        {reviewFormOpen && (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 bg-[#FDFCFA] border border-[#E2DACB] rounded-xl p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Your Name</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D1B2A] mb-1">City, Country</label>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Paris, France"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Headline</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize your stay"
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Your Impressions</label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share details on the architecture, suite comfort, and service..."
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
              />
            </div>
            {reviewError && <p className="text-xs text-red-700">{reviewError}</p>}
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#C5A265] hover:bg-[#9F7D41] text-[#0D1B2A] hover:text-[#F8F6F1] text-xs font-semibold cursor-pointer"
            >
              Publish Review
            </button>
          </form>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {hotelReviews.length === 0 ? (
            <p className="text-sm text-[#243B53]/75">
              Be the first guest to leave an impression for {hotel.name}.
            </p>
          ) : (
            hotelReviews.map((rev) => (
              <div key={rev.id} className="pb-6 border-b border-[#E2DACB]">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-0.5 text-[#C5A265]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#C5A265]" />
                    ))}
                  </div>
                  <span className="text-xs text-[#243B53]/65 tabular-nums">{rev.date}</span>
                </div>
                <h3 className="font-display text-2xl text-[#0D1B2A]">{rev.title}</h3>
                <p className="mt-2 text-sm text-[#243B53]/85 leading-relaxed">{rev.comment}</p>
                <p className="mt-4 text-xs text-[#243B53]/75">
                  <span className="font-semibold text-[#0D1B2A]">{rev.author}</span> · {rev.origin} · {rev.roomName}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      <GalleryModal
        images={hotel.gallery}
        index={galleryIdx}
        open={galleryOpen}
        onChangeIndex={setGalleryIdx}
        onClose={() => setGalleryOpen(false)}
        hotelName={hotel.name}
      />
    </div>
  );
};
