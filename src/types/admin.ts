export interface InquiryItem {
  id: string;
  name: string;
  phone: string;
  type: 'project_request' | 'contact';
  projectType: string;
  location?: string;
  spaceSize?: string;
  preferredStyle?: string;
  budgetRange?: string;
  details?: string;
  status: 'new' | 'contacted' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface BranchLocation {
  id: string;
  city: string;
  name: string;
  isHQ?: boolean;
  address: string;
  phone?: string;
  whatsapp?: string;
  workingHours?: string;
  mapUrl?: string;
  isActive: boolean;
}

export type SocialPlatform =
  | 'facebook'
  | 'tiktok'
  | 'instagram'
  | 'youtube'
  | 'snapchat'
  | 'telegram'
  | 'x'
  | 'website'
  | 'other';

export interface SocialAccountItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle?: string;
  url: string;
  isActive: boolean;
}

export interface WhatsAppAccountItem {
  id: string;
  label: string;
  number: string;
  isActive: boolean;
}

export interface SiteSettings {
  phone: string;
  additionalPhones?: string[];
  whatsapp: string;
  additionalWhatsapps?: WhatsAppAccountItem[];
  facebookUrl: string;
  tiktokUrl: string;
  socialAccounts?: SocialAccountItem[];
  branches?: BranchLocation[];
  address: string;
  workingHours: string;
  adminPin: string;
  heroImage?: string;
  heroTagline?: string;
  homepageDesignIds?: string[];
  githubToken?: string;
  githubRepo?: string;
  githubBranch?: string;
  autoSyncToGithub?: boolean;
  lastSyncTime?: string;
}

export interface VisitorLogEntry {
  id: string;
  city: string;
  region?: string;
  country: string;
  source: string;
  sourceDetail?: string;
  device: string;
  timestamp: string;
  page: string;
}

export interface SiteAnalytics {
  totalVisits: number;
  todayVisits: number;
  lastVisitDate: string;
  uniqueVisitors: number;
  whatsappClicks: number;
  pageViews: Record<string, number>;
  devices?: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  cities?: Record<string, number>;
  sources?: Record<string, number>;
  visitorLogs?: VisitorLogEntry[];
  activeVisitors?: number;
  githubViewsCount?: number;
  githubUniquesCount?: number;
  githubViewsHistory?: Array<{ timestamp: string; count: number; uniques: number }>;
  lastTrafficFetch?: string;
}
