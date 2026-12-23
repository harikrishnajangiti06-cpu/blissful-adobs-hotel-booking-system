export type CollectionCategory = 'All' | 'Coastal' | 'Sanctuary' | 'Alpine' | 'Overwater';

export type SuiteThemeId = 'ivory-navy' | 'kyoto-hinoki' | 'alpine-stone' | 'amalfi-limestone';

export type LightingMood = 'twilight' | 'golden' | 'morning' | 'candlelight';

export type TourMode = '3d-preview' | '360-tour';

export type AppView = 'home' | 'listings' | 'hotel-detail' | 'wishlist' | 'account' | 'admin';

export interface SuiteHotspot {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
  lookAt: [number, number, number];
}

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  category: string;
  description: string;
  sizeSqm: number;
  maxGuests: number;
  bedType: string;
  viewType: string;
  basePrice: number;
  availableUnits: number;
  isAvailable: boolean;
  suiteTheme: SuiteThemeId;
  image: string;
  amenities: string[];
  hasSoakingTub: boolean;
  hasPrivateTerrace: boolean;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  country: string;
  region: string;
  category: Exclude<CollectionCategory, 'All'>;
  tagline: string;
  description: string;
  heroImage: string;
  gallery: {
    url: string;
    caption: string;
  }[];
  rating: number;
  reviewCount: number;
  startingPrice: number;
  established: number;
  architect: string;
  checkInTime: string;
  checkOutTime: string;
  amenities: string[];
  highlights: string[];
  featured: boolean;
  rooms: Room[];
}

export interface Review {
  id: string;
  hotelId: string;
  author: string;
  origin: string;
  roomName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verified: boolean;
}

export interface BookingAddon {
  id: string;
  label: string;
  description: string;
  price: number;
}

export type BookingStatus = 'Confirmed' | 'Cancelled' | 'Completed';

export interface Booking {
  id: string;
  confirmationCode: string;
  userId: string;
  guestName: string;
  guestEmail: string;
  hotelId: string;
  hotelName: string;
  hotelLocation: string;
  hotelImage: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  nightlyRate: number;
  addons: BookingAddon[];
  taxes: number;
  totalPrice: number;
  specialRequests?: string;
  status: BookingStatus;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'guest' | 'admin';
  memberSince: string;
  membershipTier: string;
}

export interface SearchCriteria {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  category: CollectionCategory;
}
