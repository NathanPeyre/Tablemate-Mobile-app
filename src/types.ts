export type Difficulty = 'Beginner' | 'Intermediate' | 'Expert' | 'Mixed';
export type LocationType = 'event' | 'bar' | 'shop';

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  favoriteGames: string[];
  level: number;
  points: number;
  createdAt: any;
}

export interface Game {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  minPlayers: number;
  maxPlayers: number;
  difficulty: Difficulty;
  category: string;
  rating: number;
  reviewCount: number;
}

export interface SocialEvent {
  id: string;
  title: string;
  description: string;
  type: LocationType;
  hostId: string;
  hostName: string;
  locationName: string;
  address: string;
  lat: number;
  lng: number;
  date: any;
  maxPlayers: number;
  attendees: string[];
  gameToPlay?: string;
  difficulty: string;
  createdAt: any;
}

export interface Review {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  rating: number;
  createdAt: any;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderPhoto?: string;
  content: string;
  createdAt: any;
}
