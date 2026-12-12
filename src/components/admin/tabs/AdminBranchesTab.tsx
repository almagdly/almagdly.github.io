import React, { useState, useEffect } from 'react';
import {
  MapPin,
  PlusCircle,
  PencilSimple,
  Trash,
  FloppyDisk,
  X,
  Phone,
  WhatsappLogo,
  Clock,
  Star,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  Eye,
  EyeSlash,
  Link as LinkIcon,
  CloudArrowUp,
  CircleNotch,
} from '@phosphor-icons/react';
import { BranchLocation, SiteSettings } from '../../../types/admin';
import { adminStore, DEFAULT_BRANCHES } from '../../../services/adminStore';

interface Props {
  settings: SiteSettings;
}

export const AdminBranchesTab: React.FC<Props> = ({ settings }) => {
  const [branches, setBranches] = useState<BranchLocation[]>(
    settings.branches && settings.branches.length > 0 ? settings.branches : DEFAULT_BRANCHES
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchLocation | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  // Modal Form State
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [workingHours, setWorkingHours] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [isHQ, setIsHQ] = useState(false);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (settings.branches && settings.branches.length > 0) {
      setBranches(settings.branches);
    }
  }, [settings.branches]);

  const persistAndSync = async (updatedList: BranchLocation[], customMsg?: string) => {
    setBranches(updatedList);
    adminStore.updateSettings({ branches: updatedList });
    setFeedback({
      type: 'success',
      text: customMsg || 'تم حفظ تعديلات الفروع وجاري نشرها لجميع الأجهزة...',
    });

    setIsPublishing(true);
    try {
      const res = await adminStore.triggerImmediateRemoteSync();
      if (res.success) {
        setFeedback({
          type: 'success',
          text: 'تم حفظ ونشر تعديلات المواقع والفروع إلى جميع الأجهزة بنجاح!',
        });
      }
    } finally {
      setIsPublishing(false);
      setTimeout(() => setFeedback(null), 5000);
    }
  };

  const openAddModal = () => {
    setEditingBranch(null);
    setCity('');
    setName('');
    setAddress('');
    setPhone(settings.phone || '094 5919679');
    setWhatsapp(settings.whatsapp || '218945919679');
    setWorkingHours(settings.workingHours || 'السبت - الخميس: 9:00 ص - 9:00 م');
    setMapUrl('');
    setIsHQ(false);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (branch: BranchLocation) => {
    setEditingBranch(branch);
    setCity(branch.city);
    setName(branch.name);
    setAddress(branch.address);
    setPhone(branch.phone || '');
    setWhatsapp(branch.whatsapp || '');
    setWorkingHours(branch.workingHours || settings.workingHours || '');
    setMapUrl(branch.mapUrl || '');
    setIsHQ(Boolean(branch.isHQ));
    setIsActive(branch.isActive !== false);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !address.trim()) return;

    const cleanName = name.trim() || `فرع ${city.trim()}`;
    let updated: BranchLocation[];

    if (editingBranch) {
      updated = branches.map(b => {
        if (b.id === editingBranch.id) {
          return {
            ...b,
            city: city.trim(),
            name: cleanName,
            address: address.trim(),
            phone: phone.trim(),
            whatsapp: whatsapp.trim(),
            workingHours: workingHours.trim(),
            mapUrl: mapUrl.trim(),
            isHQ,
            isActive,
          };
        }
        return isHQ ? { ...b, isHQ: false } : b;
      });
    } else {
      const newBranch: BranchLocation = {
        id: 'branch-' + Date.now(),
        city: city.trim(),
        name: cleanName,
        address: address.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        workingHours: workingHours.trim(),
        mapUrl: mapUrl.trim(),
        isHQ,
        isActive,
      };
      const base = isHQ ? branches.map(b => ({ ...b, isHQ: false })) : branches;
      updated = [...base, newBranch];
    }

    setModalOpen(false);
    await persistAndSync(updated);
  };

  const handleDelete = async (branch: BranchLocation) => {
    if (branches.length <= 1) {
      setFeedback({ type: 'error', text: 'يجب الإبقاء على موقع واحد على الأقل للشركة.' });
      setTimeout(() => setFeedback(null), 4000);
      return;
    }
    if (window.confirm(`هل أنت متأكد من حذف موقع "${branch.name}" (${branch.city})؟`)) {
      const updated = branches.filter(b => b.id !== branch.id);
      await persistAndSync(updated, `تم حذف "${branch.name}" وجاري النشر...`);
    }
  };

  const handleToggleActive = async (branch: BranchLocation) => {
    const updated = branches.map(b =>
      b.id === branch.id ? { ...b, isActive: b.isActive === false } : b
    );
    await persistAndSync(updated);
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= branches.length) return;
    const updated = [...branches];
    const tmp = updated[index];
    updated[index] = updated[target];
    updated[target] = tmp;
    await persistAndSync(updated);
  };

  const handleRestoreThreeCities = async () => {
    if (window.confirm('هل تريد استعادة المواقع الافتراضية الثلاثة (البيضاء، طرابلس، بنغازي)؟')) {
      await persistAndSync(DEFAULT_BRANCHES, 'تمت استعادة المواقع الثلاثة الرئيسية!');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-brand-ivory font-arabic">
            إدارة المواقع والفروع (البيضاء • طرابلس • بنغازي)
          </h2>
          <p className="text-xs text-brand-ivory/60">
            تحكم كامل بجميع فروع الشركة وعناوينها وأرقام الهواتف والواتساب والخرائط، وتظهر فوراً في كل صفحات الموقع
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRestoreThreeCities}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-black/40 border border-brand-gold/25 text-brand-champagne hover:bg-brand-gold/10 transition-all"
          >
            استعادة الفروع الثلاثة
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-brand-gold to-amber-500 text-brand-dark hover:brightness-110 shadow-lg shadow-brand-gold/20 transition-all"
          >
            <PlusCircle size={18} weight="bold" />
            <span>إضافة موقع / فرع جديد</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {isPublishing ? (
              <CircleNotch size={18} className="animate-spin text-emerald-400" />
            ) : (
              <CheckCircle size={18} weight="fill" />
            )}
            <span>{feedback.text}</span>
          </div>
          {isPublishing && (
            <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
              <CloudArrowUp size={14} />
              <span>مزامنة فورية</span>
            </span>
          )}
        </div>
      )}

      {/* Branches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {branches.map((branch, idx) => (
          <div
            key={branch.id}
            className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-lg ${
              branch.isActive !== false
                ? 'bg-brand-surface border-brand-gold/25 hover:border-brand-gold/50'
                : 'bg-black/30 border-white/10 opacity-65'
            }`}
          >
            <div className="space-y-3">
              {/* Top Row: City + HQ + Visibility */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-gold/20 text-brand-gold border border-brand-gold/30 text-xs font-extrabold">
                    <MapPin size={14} weight="fill" />
                    <span>{branch.city}</span>
                  </span>
                  {branch.isHQ && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                      <Star size={11} weight="fill" />
                      <span>المقر الرئيسي</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleActive(branch)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-all ${
                    branch.isActive !== false
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-white/5 text-brand-ivory/50 border-white/10'
                  }`}
                  title={branch.isActive !== false ? 'ظاهر في الموقع (اضغط للإخفاء)' : 'مخفي من الموقع (اضغط للإظهار)'}
                >
                  {branch.isActive !== false ? <Eye size={13} /> : <EyeSlash size={13} />}
                  <span>{branch.isActive !== false ? 'ظاهر' : 'مخفي'}</span>
                </button>
              </div>

              <div>
                <h3 className="text-sm font-bold text-brand-ivory">{branch.name}</h3>
                <p className="text-xs text-brand-ivory/75 mt-1 leading-relaxed">{branch.address}</p>
              </div>

              {/* Meta Details */}
              <div className="p-3 rounded-xl bg-black/35 border border-brand-gold/10 space-y-1.5 text-[11px] text-brand-ivory/80">
                {branch.phone && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-brand-ivory/60">
                      <Phone size={13} className="text-brand-gold" />
                      <span>الهاتف:</span>
                    </span>
                    <span className="font-mono text-brand-champagne font-bold" dir="ltr">
                      {branch.phone}
                    </span>
                  </div>
                )}
                {branch.whatsapp && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-brand-ivory/60">
                      <WhatsappLogo size={13} weight="fill" className="text-[#25D366]" />
                      <span>واتساب:</span>
                    </span>
                    <span className="font-mono text-[#25D366] font-bold" dir="ltr">
                      {branch.whatsapp}
                    </span>
                  </div>
                )}
                {branch.workingHours && (
                  <div className="flex items-center gap-1.5 text-[10px] text-brand-ivory/60 pt-0.5">
                    <Clock size={12} className="text-brand-gold shrink-0" />
                    <span>{branch.workingHours}</span>
                  </div>
                )}
                {branch.mapUrl && (
                  <div className="flex items-center gap-1.5 text-[10px] text-sky-300 truncate pt-0.5">
                    <LinkIcon size={12} className="shrink-0" />
                    <a href={branch.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:underline truncate" dir="ltr">
                      {branch.mapUrl}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-3 border-t border-brand-gold/15 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="p-1.5 rounded-lg bg-black/40 border border-white/10 text-brand-ivory/60 hover:text-brand-gold disabled:opacity-25"
                  title="تقديم للأعلى"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  disabled={idx === branches.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="p-1.5 rounded-lg bg-black/40 border border-white/10 text-brand-ivory/60 hover:text-brand-gold disabled:opacity-25"
                  title="تأخير للأسفل"
                >
                  <ArrowDown size={13} />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(branch)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 border border-sky-500/30 text-xs font-bold transition-colors"
                >
                  <PencilSimple size={14} />
                  <span>تعديل</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(branch)}
                  className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30 transition-colors"
                  title="حذف الموقع"
                >
                  <Trash size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-xl bg-brand-surface border border-brand-gold/30 rounded-3xl shadow-2xl overflow-hidden my-8 animate-scaleUp">
            <div className="px-6 py-4 border-b border-brand-gold/20 flex items-center justify-between bg-black/30">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-brand-gold" weight="fill" />
                <h3 className="text-base font-bold text-brand-ivory font-arabic">
                  {editingBranch ? `تعديل فرع ${editingBranch.city}` : 'إضافة موقع / فرع جديد للشركة'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-brand-ivory/60 hover:text-brand-ivory hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-brand-ivory/90">
                    المدينة <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="مثال: البيضاء، طرابلس، بنغازي..."
                    className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-brand-ivory focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-brand-ivory/90">اسم الفرع / المعرض</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="مثال: فرع طرابلس أو المعرض الرئيسي"
                    className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-brand-ivory focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-brand-ivory/90">
                  العنوان الكامل والتفصيلي <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="مثال: شارع القهاوي (بالقرب من قرطاسية بغداد) أو منطقة الفرع..."
                  className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-brand-ivory focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-brand-ivory/90">رقم الهاتف للفرع</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    dir="ltr"
                    placeholder="094 5919679"
                    className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl font-mono text-brand-ivory focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-brand-ivory/90">رقم واتساب للفرع (بكود 218)</label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={e => setWhatsapp(e.target.value)}
                    dir="ltr"
                    placeholder="218945919679"
                    className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl font-mono text-brand-ivory focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-brand-ivory/90">ساعات العمل بالفرع</label>
                  <input
                    type="text"
                    value={workingHours}
                    onChange={e => setWorkingHours(e.target.value)}
                    placeholder="السبت - الخميس: 9:00 ص - 9:00 م"
                    className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-brand-ivory focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-brand-ivory/90">رابط خريطة جوجل (اختياري)</label>
                  <input
                    type="url"
                    value={mapUrl}
                    onChange={e => setMapUrl(e.target.value)}
                    dir="ltr"
                    placeholder="https://maps.google.com/..."
                    className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl font-mono text-brand-ivory focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl bg-black/30 border border-brand-gold/15">
                  <input
                    type="checkbox"
                    checked={isHQ}
                    onChange={e => setIsHQ(e.target.checked)}
                    className="w-4 h-4 rounded accent-brand-gold"
                  />
                  <span className="font-semibold text-brand-champagne">تعيين كمقر رئيسي للشركة</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl bg-black/30 border border-brand-gold/15">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={e => setIsActive(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-500"
                  />
                  <span className="font-semibold text-emerald-300">إظهار الفرع في الموقع للزوار</span>
                </label>
              </div>

              <div className="pt-4 border-t border-brand-gold/20 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl font-semibold text-brand-ivory/70 hover:bg-white/5"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold bg-gradient-to-r from-brand-gold to-amber-500 text-brand-dark hover:brightness-110 shadow-lg shadow-brand-gold/20"
                >
                  <FloppyDisk size={16} weight="bold" />
                  <span>حفظ ونشر الفرع</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
