import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { WhatsappLogo, ArrowLeft, Sparkle, MapPin, CaretDown, Cube, ShieldCheck, Images } from '@phosphor-icons/react';
import { getWhatsAppUrl, trackWhatsAppClick } from '../../utils/whatsapp';
import { getProjectImage } from '../../utils/assetHelper';
import { useSiteSettings, useAdminDesigns } from '../../hooks/useAdminStore';
import { DEFAULT_BRANCHES } from '../../services/adminStore';

export const HeroSection: React.FC = () => {
  const settings = useSiteSettings();
  const designs = useAdminDesigns();
  const heroImage = settings.heroImage || getProjectImage('p6.jpg');
  const activeBranches = (
    settings.branches && settings.branches.length > 0 ? settings.branches : DEFAULT_BRANCHES
  ).filter(b => b.isActive !== false);
  const citiesText = activeBranches.map(b => b.city).join(' • ') || 'البيضاء • طرابلس • بنغازي';
  const heroTagline =
    settings.heroTagline ||
    `شركة المجد للمطابخ الحديثة، غرف النوم، والديكورات الداخلية — ${citiesText}`;
  const whatsAppUrl = getWhatsAppUrl(
    'السلام عليكم شركة المجد، أود الاستفسار عن تفصيل وتصميم مساحتي (مطابخ / غرف نوم / خزائن / ديكورات).',
    settings.whatsapp
  );

  return (
    <section className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden bg-brand-dark">
      {/* Real Company Interior Background Photo */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="تصميم وتنفيذ شركة المجد للمطابخ وغرف النوم والديكورات الداخلية"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000 ease-out"
          loading="eager"
          fetchPriority="high"
          onError={e => {
            (e.target as HTMLImageElement).src = getProjectImage('p1.jpg');
          }}
        />
        {/* Luxury Emerald & Midnight Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/75 to-brand-dark/45" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,40,45,0.25)_0%,rgba(2,40,45,0.85)_100%)]" />
      </div>

      {/* Content Container */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-24 pb-16 flex flex-col items-center"
      >
        {/* Brand Eyebrow Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-dark/80 border border-brand-gold/35 text-brand-champagne text-xs font-semibold tracking-wider uppercase mb-4 backdrop-blur-md shadow-luxury">
          <Sparkle size={14} weight="fill" className="text-brand-gold shrink-0 animate-pulse" />
          <span>{heroTagline}</span>
        </div>

        {/* Active Branches Presence Pills */}
        {activeBranches.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {activeBranches.map(branch => (
              <Link
                key={branch.id}
                to="/contact"
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-surface/75 hover:bg-brand-gold/25 border border-brand-gold/35 hover:border-brand-gold text-xs font-bold text-brand-ivory hover:text-brand-champagne transition-all backdrop-blur-md shadow-sm"
              >
                <MapPin size={13} weight="fill" className="text-brand-gold" />
                <span>{branch.city}</span>
              </Link>
            ))}
          </div>
        )}

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.2] font-arabic max-w-4xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
          تصاميم راقية.<br className="hidden sm:inline" />
          <span className="text-gold-gradient">حلول داخلية متكاملة تليق بك.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-base md:text-lg text-brand-ivory/85 max-w-2xl mx-auto mt-5 font-light leading-relaxed">
          نصمم ونفصّل أرقى المطابخ العصرية، غرف النوم الفاخرة، خزائن الملابس والدريسنج روم، وتكسيات الديكور الداخلي وأعمال الـ PVC بأعلى معايير الجودة والإتقان.
        </p>

        {/* Service Quick Tags */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs text-brand-champagne/90">
          {['مطابخ مودرن', 'غرف نوم ماستر', 'خزائن ودريسنج روم', 'ديكور وصالات', 'أبواب PVC & MDF', 'تصميم 3D'].map(tag => (
            <span
              key={tag}
              className="px-3 py-1 rounded-lg bg-brand-surface/65 backdrop-blur-sm border border-brand-gold/20 hover:border-brand-gold/45 transition-colors"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Primary CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <Link
            to="/designs"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-gold via-brand-champagne to-brand-gold text-brand-dark font-extrabold text-sm sm:text-base shadow-luxury-gold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 whitespace-nowrap luxury-sheen"
          >
            <span>استكشف جميع الأعمال والتصاميم</span>
            <ArrowLeft size={18} weight="bold" />
          </Link>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackWhatsAppClick}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#25D366] text-white font-extrabold text-sm sm:text-base shadow-luxury hover:bg-[#20bd5a] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 whitespace-nowrap"
          >
            <WhatsappLogo size={20} weight="fill" />
            <span>تواصل عبر واتساب</span>
          </a>
        </div>

        {/* Luxury Glass Trust Stats Bar */}
        <div className="mt-10 w-full max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-2xl glass-card shadow-luxury">
          <div className="p-2.5 rounded-xl bg-black/25 border border-brand-gold/15 flex items-center gap-2.5 text-right">
            <Images size={20} weight="duotone" className="text-brand-gold shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-brand-ivory font-mono">+{designs.length}</p>
              <p className="text-[10px] text-brand-ivory/65">تصميم ومشروع واقعي</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-black/25 border border-brand-gold/15 flex items-center gap-2.5 text-right">
            <MapPin size={20} weight="duotone" className="text-brand-gold shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-brand-ivory font-mono">{activeBranches.length} فروع</p>
              <p className="text-[10px] text-brand-ivory/65 truncate">{citiesText}</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-black/25 border border-brand-gold/15 flex items-center gap-2.5 text-right">
            <Cube size={20} weight="duotone" className="text-brand-gold shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-brand-ivory">رندر 3D</p>
              <p className="text-[10px] text-brand-ivory/65">معاينة قبل التنفيذ</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-black/25 border border-brand-gold/15 flex items-center gap-2.5 text-right">
            <ShieldCheck size={20} weight="duotone" className="text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-brand-ivory">ضمان حقيقي</p>
              <p className="text-[10px] text-brand-ivory/65">خامات PVC & MDF أصلية</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Scroll Down Cue */}
      <a
        href="#company-intro"
        aria-label="التمرير للأسفل"
        className="hidden sm:flex absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-1 text-brand-gold/75 hover:text-brand-champagne transition-colors"
      >
        <span className="text-[10px] tracking-widest uppercase font-serif">Explore</span>
        <CaretDown size={18} weight="bold" className="animate-bounce" />
      </a>

      {/* Subtle Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-brand-dark to-transparent pointer-events-none" />
    </section>
  );
};
