import { Booking, Hotel, Review, UserAccount } from '../types';
import { INITIAL_BOOKINGS, INITIAL_HOTELS, INITIAL_REVIEWS } from '../data/hotels';

const KEYS = {
  hotels: 'blissful_abodes_hotels_v1',
  bookings: 'blissful_abodes_bookings_v1',
  reviews: 'blissful_abodes_reviews_v1',
  wishlist: 'blissful_abodes_wishlist_v1',
  user: 'blissful_abodes_user_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export const storage = {
  loadHotels: (): Hotel[] => safeRead<Hotel[]>(KEYS.hotels, INITIAL_HOTELS),
  saveHotels: (hotels: Hotel[]) => safeWrite(KEYS.hotels, hotels),

  loadBookings: (): Booking[] => safeRead<Booking[]>(KEYS.bookings, INITIAL_BOOKINGS),
  saveBookings: (bookings: Booking[]) => safeWrite(KEYS.bookings, bookings),

  loadReviews: (): Review[] => safeRead<Review[]>(KEYS.reviews, INITIAL_REVIEWS),
  saveReviews: (reviews: Review[]) => safeWrite(KEYS.reviews, reviews),

  loadWishlist: (): string[] => safeRead<string[]>(KEYS.wishlist, ['villa-aurelia-amalfi', 'kuro-sanctuary-kyoto']),
  saveWishlist: (ids: string[]) => safeWrite(KEYS.wishlist, ids),

  loadUser: (): UserAccount | null => safeRead<UserAccount | null>(KEYS.user, null),
  saveUser: (user: UserAccount | null) => {
    try {
      if (user) {
        localStorage.setItem(KEYS.user, JSON.stringify(user));
      } else {
        localStorage.removeItem(KEYS.user);
      }
    } catch {
      // Ignore storage errors
    }
  },

  resetAll: () => {
    Object.values(KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // Ignore
      }
    });
  },
};
