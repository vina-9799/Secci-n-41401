export type PageId =
  | 'portada'
  | 'informacion'
  | 'documento1'
  | 'historiaMiranda'
  | 'plan'
  | 'conocenos'
  | 'comentarios';

export type UserRole = string;

export interface AvatarPreset {
  id: string;
  label: string;
  imageUrl: string;
  isVip?: boolean;
}

export interface VipAvailability {
  showVipSection: boolean;
  availableVipIds: string[];
  totalRegistered: number;
  remainingFirstFiveSlots: number;
}

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  avatarId: string;
  customPhoto?: string;
  emailVerified: boolean;
  authProvider?: 'password' | 'google' | string;
  nameUpdatedAtMs?: number;
  registrationOrder?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface GroupMember {
  id: string;
  name: string;
  photoUrl?: string;
}

export interface GroupSectorPhoto {
  id: string;
  caption: string;
  photoUrl?: string;
}

export interface GroupCardData {
  id: string;
  groupNumber: number;
  sectorLabel: string;
  members: GroupMember[];
  sectorPhotos: GroupSectorPhoto[];
}

export type ReactionType = 'love' | 'dislike' | 'sad';

export interface WallComment {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: string;
  avatarId: string;
  parentId: string;
  message: string;
  reactions: Record<string, ReactionType>;
  createdAtMs: number;
}

export interface RegisteredMemberInfo {
  uid: string;
  displayName: string;
  role: string;
  avatarId: string;
  isOnline: boolean;
  lastSeenAtMs: number;
  createdAtMs: number;
}
