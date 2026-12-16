import React from 'react';
import { Link } from 'react-router-dom';
import { categoriesData } from '../../data/categoriesData';
import { useAdminDesigns } from '../../hooks/useAdminStore';
import { ArrowLeft, Sparkle } from '@phosphor-icons/react';

export const CategoryGrid: React.FC = () => {
  const designs = useAdminDesigns();

  return (
    <section className="py-16 sm:py-24 bg-brand-surface/20 border-y border-brand-gold/15 relative overflow-hidden">
      <div className="absolute inset-0 bg-architectural-grid opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-4 border-b border-brand-gold/15">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-gold uppercase tracking-wider mb-2">
              <Sparkle size={14} weight="fill" />
              <span>تخصصاتنا المعمارية</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-ivory tracking-tight font-arabic">
              أقسام <span className="text-gold-gradient">التصاميم</span>
            </h2>
            <p className="text-xs sm:text-sm text-brand-ivory/70 mt-1.5 font-light">
              تصفح تصاميمنا بحسب المساحة المطلوبة وشاهد أفكاراً جاهزة للتنفيذ
            </p>
          </div>

          <Link
            to="/designs"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-brand-gold hover:text-brand-champagne transition-colors self-start sm:self-auto group"
          >
            <span>عرض كل الأقسام</span>
            <ArrowLeft size={16} weight="bold" className="transition-transform group-hover:-translate-x-1" />
          </Link>
        </div>

        {/* Architectural Bento Grid (Top 2 Wide + Bottom 3 Equal) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5 sm:gap-6">
          {categoriesData.map((category, index) => {
            const actualCount = designs.filter(d => d.category === category.id).length;
            const displayCount = actualCount > 0 ? actualCount : category.count;
            const isHeroSpan = index < 2;

            return (
              <Link
                key={category.id}
                to={category.link || `/designs?category=${category.id}`}
                className={`group luxury-sheen relative rounded-2xl overflow-hidden border border-brand-gold/25 hover:border-brand-gold/75 shadow-luxury hover:shadow-2xl transition-all duration-500 flex flex-col justify-end p-5 sm:p-6 ${
                  isHeroSpan
                    ? 'lg:col-span-3 h-72 sm:h-80'
                    : 'lg:col-span-2 h-64 sm:h-72'
                }`}
              >
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={category.image}
                    alt={category.nameArabic}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/65 to-black/15 opacity-85 group-hover:opacity-75 transition-opacity duration-500" />
                </div>

                {/* Top Corner Accent */}
                <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-[11px] font-bold bg-brand-dark/85 text-brand-champagne border border-brand-gold/35 backdrop-blur-md shadow-sm">
                  {displayCount > 0 ? `${displayCount} تصميم` : 'قريباً • طلب كتالوج'}
                </div>

                <div className="absolute top-4 left-4 z-10 text-[10px] font-serif uppercase tracking-widest text-brand-gold/75 hidden sm:block">
                  {category.nameEn}
                </div>

                {/* Card Content */}
                <div className="relative z-10 space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-extrabold text-brand-ivory group-hover:text-brand-champagne transition-colors font-arabic">
                    {category.nameArabic}
                  </h3>

                  <p className="text-xs text-brand-ivory/75 line-clamp-2 font-light leading-relaxed">
                    {category.description}
                  </p>

                  <div className="pt-2.5 flex items-center justify-between text-xs font-bold text-brand-gold border-t border-brand-gold/15">
                    <span>{displayCount > 0 ? 'تصفح التصاميم' : 'طلب كتالوج عبر واتساب'}</span>
                    <div className="w-7 h-7 rounded-full bg-brand-surface/90 border border-brand-gold/35 flex items-center justify-center text-brand-gold group-hover:bg-brand-gold group-hover:text-brand-dark transition-all group-hover:-translate-x-0.5">
                      <ArrowLeft size={13} weight="bold" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
