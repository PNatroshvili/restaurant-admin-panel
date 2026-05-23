export type UserRole = 'user' | 'restaurant_manager' | 'admin';
export type UserStatus = 'active' | 'blocked';
export type RestaurantStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'suspended';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'rejected';
export type ReviewStatus = 'pending' | 'approved' | 'hidden';

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface Restaurant {
  id: string;
  name: string;
  description?: string;
  address: string;
  city: string;
  district?: string;
  phone?: string;
  ratingAvg: number;
  reviewsCount?: number;
  status: RestaurantStatus;
  cover_photo?: string;
  cuisine?: { id: string; name: string; icon?: string };
  discountPercent?: number;
  createdAt?: string;
}

export interface Booking {
  id: string;
  date: string;
  time: string;
  guestsCount: number;
  comment?: string;
  status: BookingStatus;
  createdAt?: string;
  restaurant?: { id: string; name: string; address: string };
  user?: { id: string; name: string; phone?: string; email?: string };
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  status: ReviewStatus;
  createdAt: string;
  user?: { id: string; name: string };
  restaurant?: { id: string; name: string };
}

export interface Cuisine {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface Collection {
  id: string;
  titleKa: string;
  subtitle?: string;
  emoji: string;
  accent: string;
  bg: string;
  filterType: string;
  filterValue?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface HomeSection {
  id: number;
  sectionKey: string;
  titleKa: string;
  isActive: boolean;
  sortOrder: number;
}

export interface Stats {
  totalRestaurants: number;
  pendingRestaurants: number;
  totalBookings: number;
  todayBookings: number;
  totalUsers: number;
  totalReviews: number;
  pendingReviews: number;
}
