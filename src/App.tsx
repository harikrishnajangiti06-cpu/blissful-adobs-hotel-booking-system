/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AppView,
  Booking,
  BookingStatus,
  Hotel,
  Review,
  Room,
  SearchCriteria,
  SuiteThemeId,
  TourMode,
  UserAccount,
} from './types';
import {
  DEFAULT_CHECK_IN,
  DEFAULT_CHECK_OUT,
  INITIAL_BOOKINGS,
  INITIAL_HOTELS,
  INITIAL_REVIEWS,
} from './data/hotels';
import { storage } from './utils/storage';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomeView } from './components/views/HomeView';
import { ListingsView } from './components/views/ListingsView';
import { HotelDetailView } from './components/views/HotelDetailView';
import { WishlistView } from './components/views/WishlistView';
import { AccountView } from './components/views/AccountView';
import { AdminView } from './components/views/AdminView';
import { BookingFlowModal } from './components/views/BookingFlowModal';
import { AuthModal } from './components/modals/AuthModal';
import { TourModal } from './components/modals/TourModal';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [selectedHotelId, setSelectedHotelId] = useState<string>(INITIAL_HOTELS[0].id);

  const [hotels, setHotels] = useState<Hotel[]>(() => storage.loadHotels());
  const [bookings, setBookings] = useState<Booking[]>(() => storage.loadBookings());
  const [reviews, setReviews] = useState<Review[]>(() => storage.loadReviews());
  const [wishlist, setWishlist] = useState<string[]>(() => storage.loadWishlist());
  const [user, setUser] = useState<UserAccount | null>(() => storage.loadUser());

  const [search, setSearch] = useState<SearchCriteria>({
    destination: '',
    checkIn: DEFAULT_CHECK_IN,
    checkOut: DEFAULT_CHECK_OUT,
    guests: 2,
    category: 'All',
  });

  // Modals
  const [authOpen, setAuthOpen] = useState(false);
  const [bookingTarget, setBookingTarget] = useState<{ hotel: Hotel; room: Room } | null>(null);
  const [tourTarget, setTourTarget] = useState<{
    hotel: Hotel;
    roomName: string;
    theme: SuiteThemeId;
    mode: TourMode;
  } | null>(null);

  // Toast notice
  const [toast, setToast] = useState<string | null>(null);
  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist demo state to localStorage
  useEffect(() => {
    storage.saveHotels(hotels);
  }, [hotels]);
  useEffect(() => {
    storage.saveBookings(bookings);
  }, [bookings]);
  useEffect(() => {
    storage.saveReviews(reviews);
  }, [reviews]);
  useEffect(() => {
    storage.saveWishlist(wishlist);
  }, [wishlist]);
  useEffect(() => {
    storage.saveUser(user);
  }, [user]);

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectHotel = (hotelId: string) => {
    setSelectedHotelId(hotelId);
    navigate('hotel-detail');
  };

  const handleScrollTo3D = () => {
    if (view !== 'home') {
      setView('home');
      setTimeout(() => {
        document.getElementById('suite-studio')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('suite-studio')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleWishlist = (hotelId: string) => {
    const hotel = hotels.find((h) => h.id === hotelId);
    setWishlist((prev) => {
      const exists = prev.includes(hotelId);
      notify(
        exists
          ? `Removed ${hotel?.name || 'residence'} from wishlist`
          : `Saved ${hotel?.name || 'residence'} to wishlist`
      );
      return exists ? prev.filter((id) => id !== hotelId) : [...prev, hotelId];
    });
  };

  const handleLaunchTour = (
    hotel: Hotel,
    mode: TourMode,
    theme?: SuiteThemeId,
    roomName?: string
  ) => {
    setTourTarget({
      hotel,
      roomName: roomName || hotel.rooms[0]?.name || 'Signature Suite',
      theme: theme || hotel.rooms[0]?.suiteTheme || 'ivory-navy',
      mode,
    });
  };

  const handleBookRoomById = (hotelId: string, roomId: string) => {
    const hotel = hotels.find((h) => h.id === hotelId);
    const room = hotel?.rooms.find((r) => r.id === roomId) || hotel?.rooms[0];
    if (hotel && room) {
      setBookingTarget({ hotel, room });
    }
  };

  const handleConfirmBooking = (booking: Booking) => {
    setBookings((prev) => [booking, ...prev]);
    // Adjust demo availableUnits
    setHotels((prev) =>
      prev.map((h) =>
        h.id !== booking.hotelId
          ? h
          : {
              ...h,
              rooms: h.rooms.map((r) =>
                r.id !== booking.roomId
                  ? r
                  : { ...r, availableUnits: Math.max(0, r.availableUnits - 1) }
              ),
            }
      )
    );
    notify(`Demo reservation ${booking.confirmationCode} confirmed.`);
  };

  const handleCancelBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
    );
    if (target) {
      setHotels((prev) =>
        prev.map((h) =>
          h.id !== target.hotelId
            ? h
            : {
                ...h,
                rooms: h.rooms.map((r) =>
                  r.id !== target.roomId ? r : { ...r, availableUnits: r.availableUnits + 1 }
                ),
              }
        )
      );
      notify(`Reservation ${target.confirmationCode} cancelled.`);
    }
  };

  const handleUpdateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
    notify(`Booking updated to ${status}.`);
  };

  const handleUpdateRoomPrice = (hotelId: string, roomId: string, newPrice: number) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        const rooms = h.rooms.map((r) => (r.id === roomId ? { ...r, basePrice: newPrice } : r));
        return {
          ...h,
          rooms,
          startingPrice: Math.min(...rooms.map((r) => r.basePrice)),
        };
      })
    );
  };

  const handleToggleRoomAvailability = (hotelId: string, roomId: string) => {
    setHotels((prev) =>
      prev.map((h) =>
        h.id !== hotelId
          ? h
          : {
              ...h,
              rooms: h.rooms.map((r) =>
                r.id !== roomId ? r : { ...r, isAvailable: !r.isAvailable }
              ),
            }
      )
    );
  };

  const handleAddReview = (payload: Omit<Review, 'id' | 'date' | 'verified'>) => {
    const newRev: Review = {
      ...payload,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      verified: true,
    };
    setReviews((prev) => [newRev, ...prev]);
    notify('Thank you — your review has been published.');
  };

  const handleDeleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    notify('Review removed.');
  };

  const handleResetDemoData = () => {
    storage.resetAll();
    setHotels(INITIAL_HOTELS);
    setBookings(INITIAL_BOOKINGS);
    setReviews(INITIAL_REVIEWS);
    setWishlist(['villa-aurelia-amalfi', 'kuro-sanctuary-kyoto']);
    notify('Sample data restored to defaults.');
  };

  const selectedHotel = hotels.find((h) => h.id === selectedHotelId) || hotels[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#0D1B2A]">
      <Navbar
        currentView={view}
        onNavigate={navigate}
        user={user}
        wishlistCount={wishlist.length}
        onOpenAuth={() => setAuthOpen(true)}
        onScrollTo3D={handleScrollTo3D}
      />

      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            hotels={hotels}
            reviews={reviews}
            wishlist={wishlist}
            search={search}
            onUpdateSearch={setSearch}
            onSearchSubmit={() => navigate('listings')}
            onSelectHotel={handleSelectHotel}
            onToggleWishlist={handleToggleWishlist}
            onLaunchTour={(hotel, mode, theme) => handleLaunchTour(hotel, mode, theme)}
            onBookRoom={handleBookRoomById}
          />
        )}

        {view === 'listings' && (
          <ListingsView
            hotels={hotels}
            search={search}
            wishlist={wishlist}
            onUpdateSearch={setSearch}
            onSelectHotel={handleSelectHotel}
            onToggleWishlist={handleToggleWishlist}
            onLaunchTour={(hotel, mode, theme) => handleLaunchTour(hotel, mode, theme)}
          />
        )}

        {view === 'hotel-detail' && selectedHotel && (
          <HotelDetailView
            hotel={selectedHotel}
            reviews={reviews}
            wishlist={wishlist}
            search={search}
            user={user}
            onBack={() => navigate('listings')}
            onToggleWishlist={handleToggleWishlist}
            onReserveRoom={(hotel, room) => setBookingTarget({ hotel, room })}
            onLaunchTour={(hotel, mode, theme, roomName) =>
              handleLaunchTour(hotel, mode, theme, roomName)
            }
            onAddReview={handleAddReview}
          />
        )}

        {view === 'wishlist' && (
          <WishlistView
            hotels={hotels}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onSelectHotel={handleSelectHotel}
            onLaunchTour={(hotel, mode, theme) => handleLaunchTour(hotel, mode, theme)}
            onExploreAll={() => navigate('listings')}
          />
        )}

        {view === 'account' && (
          <AccountView
            user={user}
            bookings={bookings}
            onOpenAuth={() => setAuthOpen(true)}
            onLogout={() => {
              setUser(null);
              notify('Signed out.');
            }}
            onCancelBooking={handleCancelBooking}
            onExplore={() => navigate('listings')}
          />
        )}

        {view === 'admin' && (
          <AdminView
            hotels={hotels}
            bookings={bookings}
            reviews={reviews}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onUpdateRoomPrice={handleUpdateRoomPrice}
            onToggleRoomAvailability={handleToggleRoomAvailability}
            onDeleteReview={handleDeleteReview}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      <Footer onNavigate={navigate} onScrollTo3D={handleScrollTo3D} />

      {/* Modals */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={(acct) => {
          setUser(acct);
          notify(`Signed in as ${acct.name}.`);
          if (acct.role === 'admin') navigate('admin');
        }}
      />

      <BookingFlowModal
        open={Boolean(bookingTarget)}
        hotel={bookingTarget?.hotel || null}
        room={bookingTarget?.room || null}
        search={search}
        user={user}
        onClose={() => setBookingTarget(null)}
        onConfirmBooking={handleConfirmBooking}
        onViewBookings={() => navigate('account')}
      />

      <TourModal
        open={Boolean(tourTarget)}
        onClose={() => setTourTarget(null)}
        hotelName={tourTarget?.hotel.name || ''}
        suiteName={tourTarget?.roomName || ''}
        theme={tourTarget?.theme || 'ivory-navy'}
        mode={tourTarget?.mode || '3d-preview'}
        onBookClick={
          tourTarget
            ? () => {
                const room =
                  tourTarget.hotel.rooms.find((r) => r.name === tourTarget.roomName) ||
                  tourTarget.hotel.rooms[0];
                if (room) setBookingTarget({ hotel: tourTarget.hotel, room });
              }
            : undefined
        }
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg bg-[#0D1B2A] border border-[#C5A265]/40 text-[#F8F6F1] text-xs font-medium shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
