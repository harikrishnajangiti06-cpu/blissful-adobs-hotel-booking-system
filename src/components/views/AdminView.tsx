import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, Trash2 } from 'lucide-react';
import { Booking, BookingStatus, Hotel, Review } from '../../types';
import { formatCurrency, formatDateShort } from '../../data/hotels';

interface AdminViewProps {
  hotels: Hotel[];
  bookings: Booking[];
  reviews: Review[];
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onUpdateRoomPrice: (hotelId: string, roomId: string, newPrice: number) => void;
  onToggleRoomAvailability: (hotelId: string, roomId: string) => void;
  onDeleteReview: (reviewId: string) => void;
  onResetDemoData: () => void;
}

type AdminTab = 'bookings' | 'inventory' | 'reviews';

export const AdminView: React.FC<AdminViewProps> = ({
  hotels,
  bookings,
  reviews,
  onUpdateBookingStatus,
  onUpdateRoomPrice,
  onToggleRoomAvailability,
  onDeleteReview,
  onResetDemoData,
}) => {
  const [tab, setTab] = useState<AdminTab>('bookings');
  const [query, setQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const metrics = useMemo(() => {
    const active = bookings.filter((b) => b.status === 'Confirmed');
    const revenue = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.totalPrice, 0);
    const totalRooms = hotels.reduce((s, h) => s + h.rooms.length, 0);
    const availableRooms = hotels.reduce(
      (s, h) => s + h.rooms.filter((r) => r.isAvailable && r.availableUnits > 0).length,
      0
    );
    const avgRating =
      hotels.reduce((s, h) => s + h.rating, 0) / Math.max(1, hotels.length);
    return {
      revenue,
      activeCount: active.length,
      occupancyPct: Math.round(((totalRooms - availableRooms * 0.45) / Math.max(1, totalRooms)) * 100),
      avgRating,
    };
  }, [bookings, hotels]);

  const filteredBookings = bookings.filter((b) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${b.confirmationCode} ${b.guestName} ${b.hotelName} ${b.roomName}`.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E2DACB]">
        <div>
          <p className="text-xs font-medium text-[#9F7D41] mb-1">Operations Prototype</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#0D1B2A]">Admin Dashboard</h1>
          <p className="text-sm text-[#243B53]/80 mt-1">
            Manage simulated bookings, live suite pricing, availability, and guest reviews.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {confirmReset ? (
            <>
              <button
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg border border-[#E2DACB] text-xs text-[#0D1B2A] cursor-pointer"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E2DACB] hover:border-[#0D1B2A] text-xs font-medium text-[#0D1B2A] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          )}
        </div>
      </div>

      {/* 4-column KPI Strip */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl p-5">
          <p className="text-xs text-[#243B53]/70">Portfolio Revenue (Demo)</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-[#0D1B2A] tabular-nums">
            {formatCurrency(metrics.revenue)}
          </p>
        </div>
        <div className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl p-5">
          <p className="text-xs text-[#243B53]/70">Active Reservations</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-[#0D1B2A] tabular-nums">
            {metrics.activeCount}
          </p>
        </div>
        <div className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl p-5">
          <p className="text-xs text-[#243B53]/70">Estimated Occupancy</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-[#0D1B2A] tabular-nums">
            {metrics.occupancyPct}%
          </p>
        </div>
        <div className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl p-5">
          <p className="text-xs text-[#243B53]/70">Average Rating</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium text-[#0D1B2A] tabular-nums">
            {metrics.avgRating.toFixed(2)} / 5
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-10 flex items-center gap-1 p-1 bg-[#EFEAE0] rounded-lg w-fit">
        {(
          [
            { id: 'bookings', label: `Bookings (${bookings.length})` },
            { id: 'inventory', label: 'Suites & Pricing' },
            { id: 'reviews', label: `Reviews (${reviews.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id ? 'bg-[#FDFCFA] text-[#0D1B2A] shadow-sm' : 'text-[#243B53] hover:text-[#0D1B2A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Bookings Tab */}
      {tab === 'bookings' && (
        <div className="mt-6 bg-[#FDFCFA] border border-[#E2DACB] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#E2DACB] flex items-center gap-3">
            <Search className="w-4 h-4 text-[#9F7D41]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search confirmation code, guest, or residence..."
              className="flex-1 bg-transparent text-sm text-[#0D1B2A] focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F6F1] border-b border-[#E2DACB] text-xs text-[#243B53]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Reference</th>
                  <th className="px-5 py-3.5 font-medium">Guest</th>
                  <th className="px-5 py-3.5 font-medium">Residence &amp; Suite</th>
                  <th className="px-5 py-3.5 font-medium">Dates</th>
                  <th className="px-5 py-3.5 font-medium text-right">Total</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DACB]/70">
                {filteredBookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-[#F8F6F1]/60">
                    <td className="px-5 py-4 font-mono text-xs text-[#9F7D41] whitespace-nowrap">
                      {bk.confirmationCode}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#0D1B2A] whitespace-nowrap">{bk.guestName}</p>
                      <p className="text-xs text-[#243B53]/70">{bk.guestEmail}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-[#0D1B2A] whitespace-nowrap">{bk.hotelName}</p>
                      <p className="text-xs text-[#243B53]/70 whitespace-nowrap">{bk.roomName}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#243B53] tabular-nums whitespace-nowrap">
                      {formatDateShort(bk.checkIn)} → {formatDateShort(bk.checkOut)}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[#0D1B2A] tabular-nums whitespace-nowrap">
                      {formatCurrency(bk.totalPrice)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <select
                        value={bk.status}
                        onChange={(e) => onUpdateBookingStatus(bk.id, e.target.value as BookingStatus)}
                        className="px-2.5 py-1.5 rounded-md bg-white border border-[#E2DACB] text-xs font-medium text-[#0D1B2A]"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inventory & Pricing Tab */}
      {tab === 'inventory' && (
        <div className="mt-6 space-y-6">
          {hotels.map((hotel) => (
            <div key={hotel.id} className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl overflow-hidden">
              <div className="px-6 py-4 bg-[#F8F6F1] border-b border-[#E2DACB] flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl text-[#0D1B2A]">{hotel.name}</h2>
                  <p className="text-xs text-[#243B53]/75">{hotel.location} · {hotel.category}</p>
                </div>
              </div>

              <div className="divide-y divide-[#E2DACB]/70">
                {hotel.rooms.map((rm) => (
                  <div
                    key={rm.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium text-[#0D1B2A]">{rm.name}</p>
                      <p className="text-xs text-[#243B53]/75 tabular-nums">
                        {rm.sizeSqm} m² · Max {rm.maxGuests} guests · {rm.availableUnits} units
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <label className="flex items-center gap-2 text-xs text-[#243B53]">
                        <span>Nightly USD</span>
                        <input
                          type="number"
                          min={200}
                          max={15000}
                          step={20}
                          value={rm.basePrice}
                          onChange={(e) => {
                            const val = Math.max(200, Number(e.target.value) || 0);
                            onUpdateRoomPrice(hotel.id, rm.id, val);
                          }}
                          className="w-24 px-2.5 py-1.5 rounded-md bg-white border border-[#E2DACB] font-mono text-xs text-[#0D1B2A] tabular-nums"
                        />
                      </label>

                      <button
                        onClick={() => onToggleRoomAvailability(hotel.id, rm.id)}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                          rm.isAvailable
                            ? 'bg-[#0D1B2A] text-[#E5D5B5] hover:bg-[#16293D]'
                            : 'bg-[#EFEAE0] text-[#243B53] hover:bg-[#E2DACB]'
                        }`}
                      >
                        {rm.isAvailable ? 'Available' : 'Paused'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reviews Moderation Tab */}
      {tab === 'reviews' && (
        <div className="mt-6 bg-[#FDFCFA] border border-[#E2DACB] rounded-xl divide-y divide-[#E2DACB]/80">
          {reviews.length === 0 ? (
            <p className="p-8 text-sm text-[#243B53]/75 text-center">No reviews currently published.</p>
          ) : (
            reviews.map((rev) => {
              const hotel = hotels.find((h) => h.id === rev.hotelId);
              return (
                <div key={rev.id} className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#9F7D41] tabular-nums">
                      {hotel?.name || 'Residence'} · {rev.rating}/5 · {rev.date}
                    </p>
                    <p className="font-display text-xl text-[#0D1B2A] mt-0.5">{rev.title}</p>
                    <p className="text-sm text-[#243B53]/85 mt-1">{rev.comment}</p>
                    <p className="text-xs text-[#243B53]/65 mt-2">
                      {rev.author} ({rev.origin})
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteReview(rev.id)}
                    aria-label={`Remove review by ${rev.author}`}
                    className="p-2 rounded-lg text-[#243B53]/70 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
