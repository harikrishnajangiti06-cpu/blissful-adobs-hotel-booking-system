import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { Booking, BookingAddon, Hotel, Room, SearchCriteria, UserAccount } from '../../types';
import {
  AVAILABLE_ADDONS,
  calculateNights,
  formatCurrency,
  formatDateShort,
} from '../../data/hotels';
import { LuxuryImage } from '../ui/LuxuryImage';

interface BookingFlowModalProps {
  open: boolean;
  hotel: Hotel | null;
  room: Room | null;
  search: SearchCriteria;
  user: UserAccount | null;
  onClose: () => void;
  onConfirmBooking: (booking: Booking) => void;
  onViewBookings: () => void;
}

export const BookingFlowModal: React.FC<BookingFlowModalProps> = ({
  open,
  hotel,
  room,
  search,
  user,
  onClose,
  onConfirmBooking,
  onViewBookings,
}) => {
  const [checkIn, setCheckIn] = useState(search.checkIn);
  const [checkOut, setCheckOut] = useState(search.checkOut);
  const [guests, setGuests] = useState(search.guests);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  useEffect(() => {
    if (open) {
      setCheckIn(search.checkIn);
      setCheckOut(search.checkOut);
      setGuests(Math.min(search.guests, room?.maxGuests || 2));
      setSelectedAddonIds([]);
      setGuestName(user?.name || '');
      setGuestEmail(user?.email || '');
      setSpecialRequests('');
      setError('');
      setConfirmed(null);
    }
  }, [open, search, user, room]);

  if (!open || !hotel || !room) return null;

  const nights = calculateNights(checkIn, checkOut);
  const roomSubtotal = room.basePrice * nights;
  const chosenAddons: BookingAddon[] = AVAILABLE_ADDONS.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = chosenAddons.reduce((sum, a) => sum + a.price, 0);
  const taxes = Math.round((roomSubtotal + addonsTotal) * 0.12);
  const totalPrice = roomSubtotal + addonsTotal + taxes;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) {
      setError('Please enter the primary guest name.');
      return;
    }
    if (!guestEmail.includes('@')) {
      setError('Please enter a valid confirmation email address.');
      return;
    }
    setError('');

    const code = `BA-${Math.floor(1000 + Math.random() * 9000)}`;
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      confirmationCode: code,
      userId: user?.id || 'guest-demo',
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelLocation: hotel.location,
      hotelImage: hotel.heroImage,
      roomId: room.id,
      roomName: room.name,
      checkIn,
      checkOut,
      nights,
      guests,
      nightlyRate: room.basePrice,
      addons: chosenAddons,
      taxes,
      totalPrice,
      specialRequests: specialRequests.trim() || undefined,
      status: 'Confirmed',
      createdAt: new Date().toISOString().split('T')[0],
    };

    onConfirmBooking(booking);
    setConfirmed(booking);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0D1B2A]/72"
        />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          className="relative z-10 w-full max-w-4xl rounded-xl bg-[#FDFCFA] border border-[#E2DACB] overflow-hidden shadow-2xl my-auto max-h-[92vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            aria-label="Close booking dialog"
            className="absolute top-4 right-4 z-10 p-2 rounded-lg text-[#243B53] hover:bg-[#EFEAE0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {confirmed ? (
            <div className="p-8 sm:p-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#C5A265] mx-auto mb-4" />
              <p className="text-xs font-medium text-[#9F7D41] mb-1">
                Demonstration Confirmation · {confirmed.confirmationCode}
              </p>
              <h2 className="font-display text-4xl text-[#0D1B2A]">Your stay is reserved</h2>
              <p className="mt-3 text-sm text-[#243B53]/85 max-w-md mx-auto">
                A simulated reservation has been recorded for {confirmed.roomName} at {confirmed.hotelName}. No payment card was charged.
              </p>

              <div className="mt-8 max-w-md mx-auto bg-[#F8F6F1] border border-[#E2DACB] rounded-xl p-5 text-left text-sm space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-[#243B53]/75">Guest</span>
                  <span className="font-medium text-[#0D1B2A]">{confirmed.guestName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#243B53]/75">Dates</span>
                  <span className="font-medium text-[#0D1B2A] tabular-nums">
                    {formatDateShort(confirmed.checkIn)} – {formatDateShort(confirmed.checkOut)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#243B53]/75">Duration</span>
                  <span className="font-medium text-[#0D1B2A] tabular-nums">
                    {confirmed.nights} nights · {confirmed.guests} guests
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E2DACB] flex justify-between font-semibold text-[#0D1B2A]">
                  <span>Total (Demo)</span>
                  <span className="font-mono tabular-nums">{formatCurrency(confirmed.totalPrice)}</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    onClose();
                    onViewBookings();
                  }}
                  className="px-6 py-2.5 rounded-lg bg-[#0D1B2A] text-[#F8F6F1] text-xs font-semibold cursor-pointer"
                >
                  View My Reservations
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-lg border border-[#E2DACB] text-[#0D1B2A] text-xs font-semibold cursor-pointer"
                >
                  Continue Exploring
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Form */}
              <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
                <div>
                  <p className="text-xs font-medium text-[#9F7D41] mb-1">Demo Reservation</p>
                  <h2 className="font-display text-3xl text-[#0D1B2A]">Confirm your stay</h2>
                </div>

                {/* Dates & Guests */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Check-In</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Check-Out</label>
                    <input
                      type="date"
                      value={checkOut}
                      min={checkIn}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Guests</label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm tabular-nums"
                    >
                      {Array.from({ length: room.maxGuests }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Curated Add-ons */}
                <div>
                  <p className="text-xs font-semibold text-[#0D1B2A] mb-2.5">Optional Experiences</p>
                  <div className="space-y-2">
                    {AVAILABLE_ADDONS.map((addon) => {
                      const active = selectedAddonIds.includes(addon.id);
                      return (
                        <label
                          key={addon.id}
                          className={`flex items-start justify-between gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                            active
                              ? 'border-[#C5A265] bg-[#C5A265]/8'
                              : 'border-[#E2DACB] bg-white hover:border-[#C5A265]/60'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() => toggleAddon(addon.id)}
                              className="mt-1 accent-[#C5A265]"
                            />
                            <div>
                              <p className="text-xs font-semibold text-[#0D1B2A]">{addon.label}</p>
                              <p className="text-xs text-[#243B53]/75">{addon.description}</p>
                            </div>
                          </div>
                          <span className="font-mono text-xs text-[#0D1B2A] tabular-nums shrink-0">
                            +{formatCurrency(addon.price)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Guest Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Elena Vance"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Email Address</label>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="elena@example.com"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0D1B2A] mb-1">Special Requests</label>
                  <input
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Arrival time, pillow preference, celebration note..."
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DACB] text-sm"
                  />
                </div>

                {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
              </div>

              {/* Right Summary */}
              <div className="lg:col-span-5 bg-[#F8F6F1] border-t lg:border-t-0 lg:border-l border-[#E2DACB] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="rounded-lg overflow-hidden aspect-[16/10] bg-[#0D1B2A] mb-4">
                    <LuxuryImage src={room.image} alt={room.name} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-xs text-[#9F7D41]">{hotel.name} · {hotel.location}</p>
                  <h3 className="font-display text-2xl text-[#0D1B2A]">{room.name}</h3>
                  <p className="text-xs text-[#243B53]/75 mt-1">
                    {room.sizeSqm} m² · {room.bedType}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#E2DACB] space-y-2.5 text-sm">
                    <div className="flex justify-between text-[#243B53]">
                      <span className="tabular-nums">
                        {formatCurrency(room.basePrice)} × {nights} {nights === 1 ? 'night' : 'nights'}
                      </span>
                      <span className="font-mono tabular-nums">{formatCurrency(roomSubtotal)}</span>
                    </div>
                    {chosenAddons.map((a) => (
                      <div key={a.id} className="flex justify-between text-[#243B53] text-xs">
                        <span>{a.label}</span>
                        <span className="font-mono tabular-nums">{formatCurrency(a.price)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-[#243B53]">
                      <span>Estimated Taxes &amp; Fees (12%)</span>
                      <span className="font-mono tabular-nums">{formatCurrency(taxes)}</span>
                    </div>
                    <div className="pt-3 border-t border-[#E2DACB] flex justify-between text-base font-semibold text-[#0D1B2A]">
                      <span>Total (Demo)</span>
                      <span className="font-mono tabular-nums">{formatCurrency(totalPrice)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Confirm Demo Booking
                  </button>
                  <p className="mt-2.5 text-[11px] text-center text-[#243B53]/70">
                    Prototype only · Free cancellation · No payment is processed.
                  </p>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
