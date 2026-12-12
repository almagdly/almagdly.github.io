import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  WhatsappLogo,
  PaperPlaneTilt,
  CheckCircle,
  IdentificationCard,
  ArrowSquareOut,
  Star,
} from '@phosphor-icons/react';
import { getWhatsAppUrl, trackWhatsAppClick } from '../utils/whatsapp';
import { adminStore, DEFAULT_BRANCHES, DEFAULT_SOCIAL_ACCOUNTS } from '../services/adminStore';
import { useSiteSettings } from '../hooks/useAdminStore';
import { SocialPlatformIcon, getSocialPlatformColors } from '../components/ui/SocialPlatformIcon';

export const ContactPage: React.FC = () => {
  const settings = useSiteSettings();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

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
  const extraWhatsapps = (settings.additionalWhatsapps || []).filter(w => w.isActive !== false && w.number.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    adminStore.addInquiry({
      name: name || 'زائر الموقع',
      phone: phone || '',
      type: 'contact',
      projectType: 'استفسار عام / تواصل عبر الموقع',
      details: message,
    });
  };

  return (
    <div className="pt-28 pb-20 bg-brand-dark min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-ivory tracking-tight font-arabic">
            فروعنا وتواصل مع <span className="text-gold-gradient">المجد</span>
          </h1>
          <p className="text-xs sm:text-sm text-brand-ivory/70 mt-3 leading-relaxed font-light">
            نتشرف بخدمتكم في فروع ومناطق تواجدنا: <strong className="text-brand-champagne">{citiesDisplay}</strong>، والإجابة على كافة استفساراتكم عبر الهاتف وواتساب وحساباتنا الرسمية.
          </p>
        </div>

        {/* Branches & Locations Showcase Grid */}
        {activeBranches.length > 0 && (
          <div className="mb-14">
            <div className="flex items-center justify-between mb-5 border-b border-brand-gold/15 pb-3">
              <h2 className="text-lg sm:text-xl font-bold text-brand-ivory flex items-center gap-2 font-arabic">
                <MapPin size={22} weight="fill" className="text-brand-gold" />
                <span>مواقعنا وفروع الشركة المعتمدة</span>
              </h2>
              <span className="text-xs text-brand-gold font-bold">{activeBranches.length} مواقع</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeBranches.map(branch => (
                <div
                  key={branch.id}
                  className="p-6 rounded-2xl bg-brand-surface/55 border border-brand-gold/25 hover:border-brand-gold/55 transition-all shadow-lg flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/20 border border-brand-gold/35 text-brand-gold text-xs font-extrabold">
                        <MapPin size={14} weight="fill" />
                        <span>{branch.city}</span>
                      </span>

                      {branch.isHQ && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/35 text-amber-300 text-[10px] font-bold">
                          <Star size={11} weight="fill" />
                          <span>المقر الرئيسي</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-brand-ivory font-arabic">{branch.name}</h3>
                    <p className="text-xs text-brand-ivory/80 leading-relaxed">{branch.address}</p>

                    {branch.workingHours && (
                      <p className="text-[11px] text-brand-ivory/60 flex items-center gap-1.5 pt-1">
                        <Clock size={13} className="text-brand-gold shrink-0" />
                        <span>{branch.workingHours}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-brand-gold/15 flex flex-wrap items-center gap-2">
                    <a
                      href={getWhatsAppUrl(
                        `السلام عليكم شركة المجد (${branch.city})، أود الاستفسار عن تفصيل مطبخ / ديكور داخلي.`,
                        branch.whatsapp || settings.whatsapp
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={trackWhatsAppClick}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] text-xs font-bold hover:bg-[#25D366]/30 transition-all whitespace-nowrap"
                    >
                      <WhatsappLogo size={16} weight="fill" />
                      <span>واتساب {branch.city}</span>
                    </a>

                    {branch.phone && (
                      <a
                        href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-black/40 border border-brand-gold/30 text-brand-champagne text-xs font-mono hover:bg-brand-gold/15 transition-all"
                        dir="ltr"
                      >
                        <Phone size={14} />
                        <span>{branch.phone}</span>
                      </a>
                    )}

                    {branch.mapUrl && (
                      <a
                        href={branch.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-bold hover:bg-sky-500/25 transition-all"
                      >
                        <ArrowSquareOut size={14} />
                        <span>الخريطة</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-16">
          {/* Left Column: Contact Cards (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Direct Phone & WhatsApp & Socials */}
            <div className="p-5 rounded-2xl bg-brand-surface/50 border border-brand-gold/20 space-y-3">
              <div className="w-9 h-9 rounded-xl bg-brand-gold/15 flex items-center justify-center text-brand-gold">
                <Phone size={20} weight="duotone" />
              </div>
              <h3 className="text-sm font-bold text-brand-ivory">أرقام التواصل والاتصال الرسمية</h3>
              <div className="space-y-1.5 text-xs text-brand-ivory/90 font-mono" dir="ltr">
                {allPhones.map((num, idx) => (
                  <p key={idx} className={`flex items-center justify-end gap-2 ${idx === 0 ? 'font-bold text-brand-champagne' : ''}`}>
                    <a href={`tel:${num.replace(/\s+/g, '')}`} className="hover:text-brand-gold transition-colors">
                      {num}
                    </a>
                  </p>
                ))}
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={getWhatsAppUrl('السلام عليكم شركة المجد للمطابخ الحديثة و PVC', settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsAppClick}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] text-xs font-bold hover:bg-[#25D366]/30 transition-all w-full"
                >
                  <WhatsappLogo size={18} weight="fill" />
                  <span>محادثة واستفسار عبر واتساب</span>
                </a>

                {extraWhatsapps.map(wa => (
                  <a
                    key={wa.id}
                    href={getWhatsAppUrl('السلام عليكم شركة المجد للمطابخ الحديثة و PVC', wa.number)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackWhatsAppClick}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold hover:bg-emerald-500/25 transition-all w-full"
                  >
                    <WhatsappLogo size={16} weight="fill" />
                    <span>{wa.label}</span>
                  </a>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {activeSocials.map(acc => {
                    const colors = getSocialPlatformColors(acc.platform);
                    return (
                      <a
                        key={acc.id}
                        href={acc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all ${colors.bg} ${colors.border} ${colors.text} ${colors.hoverBg}`}
                      >
                        <SocialPlatformIcon platform={acc.platform} size={16} />
                        <span className="truncate">{acc.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Working Hours */}
            <div className="p-5 rounded-2xl bg-brand-surface/50 border border-brand-gold/20 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-gold/15 flex items-center justify-center text-brand-champagne">
                <Clock size={20} weight="duotone" />
              </div>
              <h3 className="text-sm font-bold text-brand-ivory">ساعات العمل الرسمية</h3>
              <p className="text-xs text-brand-ivory/80 font-medium">{settings.workingHours}</p>
            </div>

            {/* Official Business Card Showcase */}
            <div className="p-5 rounded-2xl bg-brand-surface/50 border border-brand-gold/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-gold/15 flex items-center justify-center text-brand-champagne">
                    <IdentificationCard size={18} weight="duotone" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-brand-ivory">بطاقة العمل الرسمية</h3>
                    <span className="text-[10px] text-brand-gold">كارت الشركة الرقمي وللطباعة</span>
                  </div>
                </div>
                <a
                  href="./business-card.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-gold hover:underline"
                >
                  <span>عرض وطباعة</span>
                  <ArrowSquareOut size={13} />
                </a>
              </div>

              <a
                href="./business-card.html"
                target="_blank"
                rel="noopener noreferrer"
                className="block relative rounded-xl overflow-hidden border border-brand-gold/30 group cursor-pointer"
              >
                <img
                  src="./brand/business_card_mockup.jpg"
                  alt="بطاقة شركة المجد للمطابخ الحديثة"
                  className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
                  <span className="text-[11px] font-bold text-brand-champagne flex items-center gap-1.5">
                    <ArrowSquareOut size={14} />
                    <span>انقر لمعاينة وتحميل كارت الشركة المعتمد</span>
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Right Column: Contact Form (7 cols) */}
          <div className="lg:col-span-7 bg-brand-surface/60 border border-brand-gold/30 rounded-3xl p-6 sm:p-8 shadow-luxury backdrop-blur-xl">
            <h3 className="text-lg font-bold text-brand-ivory mb-1 font-arabic">أرسل لنا استفسارك مباشرة</h3>
            <p className="text-xs text-brand-ivory/60 mb-5">
              سيتواصل معك فريق شركة المجد ({citiesDisplay}) في أقرب وقت
            </p>

            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-brand-gold mb-1.5">الاسم</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="اسمك الكريم"
                    className="w-full bg-brand-dark/90 border border-brand-gold/20 focus:border-brand-gold rounded-xl px-4 py-2.5 text-xs sm:text-sm text-brand-ivory outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-gold mb-1.5">رقم الهاتف (ليبي)</label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="09X XXXXXXX"
                    className="w-full bg-brand-dark/90 border border-brand-gold/20 focus:border-brand-gold rounded-xl px-4 py-2.5 text-xs sm:text-sm text-brand-ivory outline-none text-right"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-gold mb-1.5">الرسالة أو نوع العمل المطلوب</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="مطابخ حديثة، أبواب ونوافذ PVC، غرف نوم، ديكور داخلي... (حدد مدينتك: البيضاء، طرابلس، بنغازي)"
                    className="w-full bg-brand-dark/90 border border-brand-gold/20 focus:border-brand-gold rounded-xl p-3 text-xs sm:text-sm text-brand-ivory outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-gold via-brand-champagne to-brand-gold text-brand-dark font-extrabold text-xs sm:text-sm shadow-luxury-gold hover:opacity-95 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <PaperPlaneTilt size={16} weight="fill" className="text-brand-dark" />
                  <span>إرسال الرسالة</span>
                </button>
              </form>
            ) : (
              <div className="py-8 text-center space-y-4">
                <CheckCircle size={36} weight="fill" className="text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-brand-ivory">تم حفظ رسالتك بنجاح</h4>
                <p className="text-xs text-brand-ivory/70 max-w-sm mx-auto leading-relaxed">
                  شكراً لتواصلك مع شركة المجد ({citiesDisplay}). أرسل رسالتك الآن مباشرة عبر واتساب ليصلك الرد الفوري من مهندسينا:
                </p>
                <div>
                  <a
                    href={getWhatsAppUrl(
                      `رسالة تواصل جديدة عبر الموقع:\nالاسم: ${name}\nرقم الهاتف: ${phone}\nالرسالة: ${message}`,
                      settings.whatsapp
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackWhatsAppClick}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:bg-[#20bd5a] transition-all shadow-md"
                  >
                    <WhatsappLogo size={18} weight="fill" />
                    <span>إرسال الرسالة إلى واتساب للإجابة الفورية</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
