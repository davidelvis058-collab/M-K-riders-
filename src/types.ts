export type UserRole = 'admin' | 'member' | 'leader' | 'guest';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  isApproved: boolean;
  joinedAt: string;
  phone?: string;
  idNumber?: string;
  bikeType?: string;
  leaderTitle?: 'Chairman' | 'Vice Chairman' | 'Treasurer' | 'Secretary' | 'Ride Co-ordinator' | 'Safety Officer';
}

export interface Contribution {
  id: string;
  uid: string;
  amount: number;
  date: string;
  type: 'monthly' | 'special' | 'event';
  description: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  location: string;
  imageUrl?: string;
  status: 'Upcoming' | 'Planning' | 'Completed';
  participants: string[]; // Array of uids
}

export interface FinanceRecord {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  category: string;
  createdAt: string;
}

export interface Leader {
  uid: string;
  role: string;
  order: number;
}
