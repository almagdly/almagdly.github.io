import React from 'react';
import {
  InstagramLogo,
  YoutubeLogo,
  TelegramLogo,
  SnapchatLogo,
  Globe,
  Link as LinkIcon,
  XLogo,
} from '@phosphor-icons/react';
import { SocialPlatform } from '../../types/admin';

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  facebook: 'فيسبوك (Facebook)',
  tiktok: 'تيك توك (TikTok)',
  instagram: 'إنستغرام (Instagram)',
  youtube: 'يوتيوب (YouTube)',
  snapchat: 'سناب شات (Snapchat)',
  telegram: 'تيليجرام (Telegram)',
  x: 'إكس / تويتر (X)',
  website: 'موقع إلكتروني',
  other: 'حساب آخر',
};

export function getSocialPlatformColors(platform: SocialPlatform): {
  bg: string;
  border: string;
  text: string;
  hoverBg: string;
} {
  switch (platform) {
    case 'facebook':
      return {
        bg: 'bg-[#1877F2]/20',
        border: 'border-[#1877F2]/40',
        text: 'text-[#4C9AFF]',
        hoverBg: 'hover:bg-[#1877F2]/30',
      };
    case 'tiktok':
      return {
        bg: 'bg-black/70',
        border: 'border-brand-gold/40',
        text: 'text-brand-ivory hover:text-brand-champagne',
        hoverBg: 'hover:bg-black/90',
      };
    case 'instagram':
      return {
        bg: 'bg-gradient-to-tr from-amber-500/20 via-pink-500/20 to-purple-500/20',
        border: 'border-pink-500/40',
        text: 'text-pink-300',
        hoverBg: 'hover:brightness-110',
      };
    case 'youtube':
      return {
        bg: 'bg-red-600/20',
        border: 'border-red-500/40',
        text: 'text-red-400',
        hoverBg: 'hover:bg-red-600/30',
      };
    case 'snapchat':
      return {
        bg: 'bg-yellow-400/20',
        border: 'border-yellow-400/40',
        text: 'text-yellow-300',
        hoverBg: 'hover:bg-yellow-400/30',
      };
    case 'telegram':
      return {
        bg: 'bg-sky-500/20',
        border: 'border-sky-400/40',
        text: 'text-sky-300',
        hoverBg: 'hover:bg-sky-500/30',
      };
    case 'x':
      return {
        bg: 'bg-neutral-800/80',
        border: 'border-white/25',
        text: 'text-white',
        hoverBg: 'hover:bg-neutral-700/80',
      };
    default:
      return {
        bg: 'bg-brand-surface/70',
        border: 'border-brand-gold/35',
        text: 'text-brand-champagne',
        hoverBg: 'hover:bg-brand-gold/20',
      };
  }
}

export const SocialPlatformIcon: React.FC<{
  platform: SocialPlatform;
  size?: number;
  className?: string;
}> = ({ platform, size = 16, className = '' }) => {
  switch (platform) {
    case 'facebook':
      return (
        <svg className={`fill-current ${className}`} style={{ width: size, height: size }} viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg className={`fill-current text-brand-gold ${className}`} style={{ width: size, height: size }} viewBox="0 0 24 24">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
      );
    case 'instagram':
      return <InstagramLogo size={size} weight="duotone" className={className} />;
    case 'youtube':
      return <YoutubeLogo size={size} weight="fill" className={className} />;
    case 'snapchat':
      return <SnapchatLogo size={size} weight="duotone" className={className} />;
    case 'telegram':
      return <TelegramLogo size={size} weight="duotone" className={className} />;
    case 'x':
      return <XLogo size={size} weight="bold" className={className} />;
    case 'website':
      return <Globe size={size} weight="duotone" className={className} />;
    default:
      return <LinkIcon size={size} weight="bold" className={className} />;
  }
};
