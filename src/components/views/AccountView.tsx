import React, { useState } from 'react';
import { Calendar, LogOut, User } from 'lucide-react';
import { Booking, UserAccount } from '../../types';
import { formatCurrency, formatDateShort } from '../../data/hotels';
import { LuxuryImage } from '../ui/LuxuryImage';

interface AccountViewProps {
  user: UserAccount | null;
  bookings: Booking[];
  onOpenAuth: () => void;
  onLogout: () => void;
  onCancelBooking: (bookingId: string) => void;
  onExplore: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  bookings,
  onOpenAuth,
  onLogout,
  onCancelBooking,
  onExplore,
}) => {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-20 pb-24 text-center">
        <User className="w-10 h-10 text-[#C5A265] mx-auto mb-4" />
        <h1 className="font-display text-4xl sm:text-5xl text-[#0D1B2A]">Guest Reservations</h1>
        <p className="mt-3 text-sm sm:text-base text-[#243B53]/85 max-w-md mx-auto">
          Sign in with a demo account to review your itinerary, manage upcoming reservations, or test instant cancellations.
        </p>
        <button
          onClick={onOpenAuth}
          className="mt-8 px-7 py-3 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-[#F8F6F1] text-sm font-semibold cursor-pointer"
        >
          Sign In / Try Demo Guest
        </button>
      </div>
    );
  }

  const userBookings =
    user.role === 'admin'
      ? bookings
      : bookings.filter(
          (b) =>
            b.userId === user.id ||
            b.guestEmail.toLowerCase() === user.email.toLowerCase() ||
            b.userId === 'guest-demo'
        );

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[#E2DACB]">
        <div>
          <p className="text-xs font-medium text-[#9F7D41] mb-1">
            {user.membershipTier} · Member since {user.memberSince}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#0D1B2A]">{user.name}</h1>
          <p className="text-sm text-[#243B53]/80 mt-1">{user.email}</p>
        </div>

        <button
          onClick={onLogout}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E2DACB] hover:border-[#0D1B2A] text-xs font-semibold text-[#0D1B2A] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      {/* Reservations */}
      <div className="mt-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-3xl text-[#0D1B2A]">
            {user.role === 'admin' ? 'All Portfolio Reservations' : 'My Reservations'}
          </h2>
          <span className="text-xs text-[#243B53]/75 tabular-nums">
            {userBookings.length} {userBookings.length === 1 ? 'stay' : 'stays'}
          </span>
        </div>

        {userBookings.length === 0 ? (
          <div className="py-16 px-6 text-center bg-[#FDFCFA] border border-[#E2DACB] rounded-xl">
            <Calendar className="w-8 h-8 text-[#C5A265] mx-auto mb-3" />
            <p className="font-display text-2xl text-[#0D1B2A]">No reservations yet</p>
            <p className="text-sm text-[#243B53]/80 mt-1">
              Explore our curated residences to create your first demonstration booking.
            </p>
            <button
              onClick={onExplore}
              className="mt-6 px-5 py-2.5 rounded-lg bg-[#0D1B2A] text-[#F8F6F1] text-xs font-semibold cursor-pointer"
            >
              Browse Residences
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {userBookings.map((bk) => {
              const isConfirming = confirmCancelId === bk.id;
              return (
                <div
                  key={bk.id}
                  className="bg-[#FDFCFA] border border-[#E2DACB] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
                >
                  <div className="md:col-span-3 aspect-[16/10] md:aspect-auto bg-[#0D1B2A]">
                    <LuxuryImage src={bk.hotelImage} alt={bk.hotelName} className="w-full h-full object-cover" />
                  </div>

                  <div className="md:col-span-6 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                        <span className="font-mono text-[#9F7D41]">{bk.confirmationCode}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            bk.status === 'Confirmed'
                              ? 'text-[#0D1B2A]'
                              : bk.status === 'Completed'
                              ? 'text-[#243B53]'
                              : 'text-red-700'
                          }`}
                        >
                          {bk.status}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl text-[#0D1B2A]">{bk.hotelName}</h3>
                      <p className="text-sm text-[#243B53]/85">
                        {bk.roomName} · {bk.hotelLocation}
                      </p>
                      <p className="mt-3 text-xs text-[#243B53] tabular-nums">
                        {formatDateShort(bk.checkIn)} – {formatDateShort(bk.checkOut)} ({bk.nights} nights · {bk.guests} guests)
                      </p>
                      {bk.addons.length > 0 && (
                        <p className="mt-1.5 text-xs text-[#243B53]/70">
                          Includes: {bk.addons.map((a) => a.label).join(', ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-3 p-6 bg-[#F8F6F1]/70 border-t md:border-t-0 md:border-l border-[#E2DACB] flex flex-col justify-between">
                    <div>
                      <span className="text-xs text-[#243B53]/70 block">Total (Demo)</span>
                      <span className="font-mono text-2xl font-medium text-[#0D1B2A] tabular-nums">
                        {formatCurrency(bk.totalPrice)}
                      </span>
                    </div>

                    {bk.status === 'Confirmed' && (
                      <div className="mt-5">
                        {isConfirming ? (
                          <div className="space-y-2">
                            <p className="text-[11px] text-[#243B53]">
                              Full demo refund ({formatCurrency(bk.totalPrice)}). Cancel stay?
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  onCancelBooking(bk.id);
                                  setConfirmCancelId(null);
                                }}
                                className="flex-1 py-2 px-2 rounded-md bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmCancelId(null)}
                                className="flex-1 py-2 px-2 rounded-md border border-[#E2DACB] text-[#0D1B2A] text-xs font-medium cursor-pointer"
                              >
                                Keep
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmCancelId(bk.id)}
                            className="w-full py-2 px-3 rounded-lg border border-red-200 hover:border-red-700 text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Cancel Reservation
                          </button>
                        )}
                      </div>
                    )}
                    {bk.status === 'Cancelled' && (
                      <p className="mt-4 text-xs text-red-700/80">Reservation cancelled · Refunded (Demo)</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
