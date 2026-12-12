import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Heart, Sparkle, WhatsappLogo, House, Image, SquaresFour, Info, PaperPlaneTilt } from '@phosphor-icons/react';
import { getWhatsAppUrl, trackWhatsAppClick } from '../../utils/whatsapp';
import { useSiteSettings } from '../../hooks/useAdminStore';
import { DEFAULT_SOCIAL_ACCOUNTS } from '../../services/adminStore';
import { SocialPlatformIcon, getSocialPlatformColors } from '../ui/SocialPlatformIcon';
import logoImg from '../../assets/logo.png';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: { name: string; path: string }[];
  favoriteCount: number;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  isOpen,
  onClose,
  navLinks,
  favoriteCount,
}) => {
  const location = useLocation();
  const settings = useSiteSettings();

  const activeSocials = (
    settings.socialAccounts && settings.socialAccounts.length > 0
      ? settings.socialAccounts
      : DEFAULT_SOCIAL_ACCOUNTS
  ).filter(a => a.isActive !== false && Boolean((a.url || '').trim()));

  const getLinkIcon = (path: string) => {
    switch (path) {
      case '/': return <House size={20} />;
      case '/designs': return <Image size={20} />;
      case '/services': return <SquaresFour size={20} />;
      case '/about': return <Info size={20} />;
      case '/contact': return <PaperPlaneTilt size={20} />;
      default: return <House size={20} />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-brand-dark/80 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Drawer Content */}
      <div className="relative w-full max-w-xs h-full bg-brand-dark border-r border-brand-gold/20 shadow-2xl flex flex-col z-10 overflow-y-auto transform transition-transform duration-300 ease-out">
        {/* Header */}
        <div className="p-4 border-b border-brand-gold/15 flex items-center justify-between bg-brand-surface/60">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center shrink-0">
              <img src={logoImg} alt="المجد" className="h-10 w-auto object-contain" />
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4/5 h-[2px] bg-gradient-to-r from-transparent via-brand-gold/70 to-transparent rounded-full blur-[1px]" />
            </div>
            <div>
              <h3 className="font-extrabold text-brand-ivory text-base">المجد</h3>
              <p className="text-[10px] text-brand-gold font-serif">AL MĀGD</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-brand-ivory/70 hover:text-brand-gold"
            aria-label="إغلاق القائمة"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav Links */}
        <div className="p-4 flex-1 space-y-1">
          <p className="text-[10px] font-bold text-brand-gold/70 tracking-wider uppercase mb-2 px-3">
            التنقل
          </p>
          {navLinks.map(link => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-surface text-brand-gold border border-brand-gold/30'
                    : 'text-brand-ivory/80 hover:bg-brand-surface/40 hover:text-brand-champagne'
                }`}
              >
                <span className={isActive ? 'text-brand-gold' : 'text-brand-ivory/50'}>
                  {getLinkIcon(link.path)}
                </span>
                <span>{link.name}</span>
              </Link>
            );
          })}

          {/* Favorites */}
          <Link
            to="/favorites"
            onClick={onClose}
            className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              location.pathname === '/favorites'
                ? 'bg-brand-surface text-brand-gold border border-brand-gold/30'
                : 'text-brand-ivory/80 hover:bg-brand-surface/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <Heart
                size={20}
                weight={favoriteCount > 0 ? 'fill' : 'regular'}
                className={favoriteCount > 0 ? 'text-brand-gold' : 'text-brand-ivory/50'}
              />
              <span>المفضلة</span>
            </div>
            {favoriteCount > 0 && (
              <span className="bg-brand-gold text-brand-dark text-[10px] font-bold px-2 py-0.5 rounded-full">
                {favoriteCount}
              </span>
            )}
          </Link>

          {/* Admin Link */}
          <Link
            to="/admin"
            onClick={onClose}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              location.pathname === '/admin'
                ? 'bg-brand-surface text-brand-gold border border-brand-gold/30'
                : 'text-brand-ivory/50 hover:bg-brand-surface/40 hover:text-brand-gold'
            }`}
          >
            <SquaresFour size={20} className="text-brand-gold/70" />
            <span>لوحة الإدارة</span>
          </Link>
        </div>

        {/* Bottom CTAs */}
        <div className="p-4 border-t border-brand-gold/15 space-y-2.5 bg-brand-surface/40">
          <Link
            to="/request"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-gold via-brand-champagne to-brand-gold text-brand-dark shadow-luxury-gold hover:opacity-95 transition-all"
          >
            <Sparkle size={14} weight="fill" className="text-brand-dark" />
            <span>ابدأ مشروعك</span>
          </Link>

          <a
            href={getWhatsAppUrl('السلام عليكم، أود التواصل مع فريق شركة المجد للاستفسار عن التصاميم.', settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackWhatsAppClick}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] hover:bg-[#25D366]/30 transition-all"
          >
            <WhatsappLogo size={16} weight="fill" />
            <span>محادثة واتساب مباشرة</span>
          </a>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {activeSocials.map(acc => {
              const colors = getSocialPlatformColors(acc.platform);
              return (
                <a
                  key={acc.id}
                  href={acc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-[11px] font-bold transition-all truncate ${colors.bg} ${colors.border} ${colors.text}`}
                >
                  <SocialPlatformIcon platform={acc.platform} size={14} />
                  <span className="truncate">{acc.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
