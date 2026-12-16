import React from 'react';
import { WhatsappLogo } from '@phosphor-icons/react';
import { getWhatsAppUrl, trackWhatsAppClick } from '../../utils/whatsapp';
import { useSiteSettings } from '../../hooks/useAdminStore';

export const FloatingWhatsApp: React.FC = () => {
  const settings = useSiteSettings();
  const whatsAppUrl = getWhatsAppUrl(
    'السلام عليكم شركة المجد، أود الاستفسار عن تفصيل وتصميم مطبخ عصري أو ديكور داخلي.',
    settings.whatsapp
  );

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center">
      <a
        href={whatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={trackWhatsAppClick}
        className="group relative flex items-center gap-2 px-3.5 py-3 sm:px-5 sm:py-3.5 rounded-full bg-gradient-to-r from-[#25D366] to-[#1DA851] text-white shadow-[0_12px_30px_rgba(37,211,102,0.35)] hover:shadow-[0_14px_34px_rgba(37,211,102,0.5)] hover:scale-105 active:scale-95 transition-all duration-300 border border-white/25"
        aria-label="تواصل عبر واتساب"
        title="تواصل عبر واتساب"
      >
        <span className="relative flex h-2.5 w-2.5 sm:hidden">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
        </span>
        <WhatsappLogo size={22} weight="fill" className="text-white drop-shadow-sm shrink-0" />
        <span className="hidden sm:inline text-xs sm:text-sm font-extrabold tracking-wide whitespace-nowrap">
          تواصل عبر واتساب
        </span>
        <span className="sm:hidden text-xs font-extrabold tracking-wide whitespace-nowrap">
          واتساب
        </span>
      </a>
    </div>
  );
};
