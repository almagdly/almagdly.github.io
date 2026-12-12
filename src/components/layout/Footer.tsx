import React from 'react';
import { Link } from 'react-router-dom';
import { WhatsappLogo, Phone, MapPin, ArrowUp, LockKey } from '@phosphor-icons/react';
import { getWhatsAppUrl, trackWhatsAppClick } from '../../utils/whatsapp';
import { useSiteSettings } from '../../hooks/useAdminStore';
import { DEFAULT_BRANCHES, DEFAULT_SOCIAL_ACCOUNTS } from '../../services/adminStore';
import { SocialPlatformIcon, getSocialPlatformColors } from '../ui/SocialPlatformIcon';
import logoImg from '../../assets/logo.png';

export const Footer: React.FC = () => {
  const settings = useSiteSettings();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeBranches = (
    settings.branches && settings.branches.length > 0 ? settings.branches : DEFAULT_BRANCHES
  ).filter(b => b.isActive !== false);

  const citiesDisplay = activeBranches.map(b => b.city).join(' • ') || 'البيضاء • طرابلس • بنغازي';

  const activeSocials = (
    settings.socialAccounts && settings.socialAccounts.length > 0
      ? settings.socialAccounts
      : DEFAULT_SOCIAL_ACCOUNTS
  ).filter(a => a.isActive !== false && Boolean((a.url || '').trim()));

  const allPhones = [settings.phone, ...(settings.additionalPhones || [])].filter(Boolean);

  return (
    <footer className="bg-brand-dark border-t border-brand-gold/20 pt-16 pb-10 text-brand-ivory relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-brand-surface/30 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-brand-gold/15">
          {/* Column 1 & 2: Brand & About */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="flex items-center gap-3.5 group">
              <div className="relative flex items-center justify-center shrink-0 py-1">
                <img
                  src={logoImg}
                  alt="شركة المجد للمطابخ الحديثة و PVC"
                  className="h-12 sm:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4/5 h-[2px] bg-gradient-to-r from-transparent via-brand-gold/80 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-[1px] pointer-events-none" />
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-full h-4 bg-brand-gold/25 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-brand-ivory tracking-wide font-arabic">المجد</span>
                  <span className="text-sm font-light text-brand-gold font-serif tracking-widest">AL MĀGD</span>
                </div>
                <p className="text-xs text-brand-champagne font-medium tracking-wide">
                  Modern Kitchens & P V C
                </p>
              </div>
            </Link>

            <p className="text-sm text-brand-ivory/70 leading-relaxed max-w-md">
              شركة المجد لصناعة وأعمال المطابخ العصرية والأبواب والنوافذ والديكورات الداخلية (PVC | MDF). نصمم وننفذ المساحات التي تلبي طموحك في <strong className="text-brand-champagne">{citiesDisplay}</strong> وكافة المدن الليبية بأعلى معايير الإتقان.
            </p>

            {/* Direct WhatsApp Badge */}
            <a
              href={getWhatsAppUrl('السلام عليكم، أود التواصل مع شركة المجد للمطابخ الحديثة و PVC.', settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackWhatsAppClick}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-brand-surface/80 border border-brand-gold/30 hover:border-brand-gold text-brand-ivory hover:text-brand-champagne transition-all text-xs font-semibold shadow-inner-luxury group"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>تواصل مباشر واستشارة عبر واتساب</span>
              <WhatsappLogo size={16} weight="fill" className="text-emerald-400 group-hover:scale-110 transition-transform" />
            </a>
          </div>

          {/* Column 3: Quick Navigation */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-brand-gold tracking-wider uppercase font-arabic">
              روابط سريعة
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link to="/designs" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  معرض التصاميم
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  خدماتنا المتكاملة
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  تصاميمي المفضلة
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  عن شركة المجد
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  فروعنا وتواصل معنا
                </Link>
              </li>
              <li>
                <Link to="/request" className="text-brand-gold hover:text-brand-champagne font-medium transition-colors">
                  اطلب تصميمك الآن
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Categories */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-brand-gold tracking-wider uppercase font-arabic">
              أقسام التصاميم
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/designs?category=kitchens" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  مطابخ عصرية
                </Link>
              </li>
              <li>
                <Link to="/designs?category=bedrooms" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  غرف نوم فاخرة
                </Link>
              </li>
              <li>
                <Link to="/designs?category=living-rooms" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  غرف معيشة ومجالس
                </Link>
              </li>
              <li>
                <Link to="/designs?category=wardrobes" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  خزائن ودولاب ملابس
                </Link>
              </li>
              <li>
                <Link to="/designs?category=interior-design" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  ديكور وتصميم صالات
                </Link>
              </li>
              <li>
                <Link to="/designs?category=pvc-doors" className="text-brand-ivory/70 hover:text-brand-champagne transition-colors">
                  أبواب وأعمال PVC
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Branches, Contact & Social */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-brand-gold tracking-wider uppercase font-arabic">
              مواقعنا وتواصل معنا
            </h4>
            <ul className="space-y-3 text-sm text-brand-ivory/70">
              {activeBranches.map(branch => (
                <li key={branch.id} className="flex items-start gap-2 text-xs leading-relaxed">
                  <MapPin size={15} weight="duotone" className="text-brand-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-brand-champagne">{branch.city}: </span>
                    <span className="text-brand-ivory/75">{branch.address}</span>
                  </div>
                </li>
              ))}

              <li className="flex items-start gap-2.5 pt-1">
                <Phone size={16} weight="duotone" className="text-brand-gold shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-xs text-brand-ivory/90 font-mono" dir="ltr">
                  {allPhones.map((num, i) => (
                    <div key={i}>
                      <a href={`tel:${num.replace(/\s+/g, '')}`} className="hover:text-brand-gold transition-colors">
                        {num}
                      </a>
                    </div>
                  ))}
                </div>
              </li>
            </ul>

            {/* Dynamic Social Links */}
            <div className="pt-2">
              <p className="text-xs text-brand-gold/80 mb-2">تابعنا على منصاتنا الرسمية:</p>
              <div className="flex flex-wrap gap-2">
                {activeSocials.map(acc => {
                  const colors = getSocialPlatformColors(acc.platform);
                  return (
                    <a
                      key={acc.id}
                      href={acc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all shadow-sm ${colors.bg} ${colors.border} ${colors.text} ${colors.hoverBg}`}
                      aria-label={acc.label}
                    >
                      <SocialPlatformIcon platform={acc.platform} size={15} />
                      <span>{acc.label}</span>
                    </a>
                  );
                })}

                <a
                  href={getWhatsAppUrl('السلام عليكم شركة المجد', settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsAppClick}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] hover:bg-[#25D366]/30 text-xs font-bold transition-all"
                  aria-label="واتساب"
                >
                  <WhatsappLogo size={16} weight="fill" />
                  <span>واتساب</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-ivory/50">
          <div className="flex items-center gap-2 text-center sm:text-right">
            <span>
              © {new Date().getFullYear()} شركة المجد للمطابخ الحديثة و P V C - {citiesDisplay}، ليبيا. جميع الحقوق محفوظة.
            </span>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-brand-champagne/70">نصمم المساحات التي تشبهك</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-brand-ivory/30 hover:text-brand-gold transition-colors text-[11px]"
              title="لوحة الإدارة"
            >
              <LockKey size={13} weight="duotone" />
              <span>لوحة الإدارة</span>
            </Link>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-brand-gold hover:text-brand-champagne transition-colors"
              aria-label="العودة لأعلى الصفحة"
            >
              <span>للأعلى</span>
              <ArrowUp size={16} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
