import React, { useState, useEffect } from 'react';
import {
  FloppyDisk,
  Key,
  WhatsappLogo,
  Phone,
  CheckCircle,
  ShieldCheck,
  CloudArrowUp,
  ArrowClockwise,
  GitBranch,
  CircleNotch,
  WarningCircle,
  PlusCircle,
  Trash,
  ShareNetwork,
  Eye,
  EyeSlash,
} from '@phosphor-icons/react';
import {
  SiteSettings,
  SocialAccountItem,
  SocialPlatform,
  WhatsAppAccountItem,
} from '../../../types/admin';
import { adminStore, DEFAULT_SOCIAL_ACCOUNTS } from '../../../services/adminStore';
import { githubSync } from '../../../services/githubSync';
import { SocialPlatformIcon, SOCIAL_PLATFORM_LABELS } from '../../ui/SocialPlatformIcon';

interface Props {
  settings: SiteSettings;
}

export const AdminSettingsTab: React.FC<Props> = ({ settings }) => {
  const [formData, setFormData] = useState<SiteSettings>({ ...settings });
  const [isDirty, setIsDirty] = useState(false);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMessage, setPinMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSavingAndSyncing, setIsSavingAndSyncing] = useState(false);

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Hydrate form when remote settings arrive (unless user is actively editing unsaved changes)
  useEffect(() => {
    if (!isDirty) {
      setFormData({ ...settings });
    }
  }, [settings, isDirty]);

  const updateForm = (patch: Partial<SiteSettings>) => {
    setIsDirty(true);
    setFormData(prev => ({ ...prev, ...patch }));
  };

  // === Additional Phones Helpers ===
  const additionalPhones = formData.additionalPhones || [];
  const handleAddPhone = () => {
    updateForm({ additionalPhones: [...additionalPhones, ''] });
  };
  const handleChangePhone = (idx: number, val: string) => {
    const next = [...additionalPhones];
    next[idx] = val;
    updateForm({ additionalPhones: next });
  };
  const handleRemovePhone = (idx: number) => {
    updateForm({ additionalPhones: additionalPhones.filter((_, i) => i !== idx) });
  };

  // === Additional WhatsApp Helpers ===
  const additionalWhatsapps: WhatsAppAccountItem[] = formData.additionalWhatsapps || [];
  const handleAddWhatsapp = () => {
    updateForm({
      additionalWhatsapps: [
        ...additionalWhatsapps,
        { id: 'wa-' + Date.now(), label: 'رقم واتساب إضافي', number: '218', isActive: true },
      ],
    });
  };
  const handleUpdateWhatsapp = (id: string, patch: Partial<WhatsAppAccountItem>) => {
    updateForm({
      additionalWhatsapps: additionalWhatsapps.map(w => (w.id === id ? { ...w, ...patch } : w)),
    });
  };
  const handleRemoveWhatsapp = (id: string) => {
    updateForm({ additionalWhatsapps: additionalWhatsapps.filter(w => w.id !== id) });
  };

  // === Social Accounts Helpers ===
  const socialAccounts: SocialAccountItem[] =
    formData.socialAccounts && formData.socialAccounts.length > 0
      ? formData.socialAccounts
      : DEFAULT_SOCIAL_ACCOUNTS;

  const handleAddSocialAccount = () => {
    const newAcc: SocialAccountItem = {
      id: 'acc-' + Date.now(),
      platform: 'instagram',
      label: 'إنستغرام (حساب جديد)',
      handle: '',
      url: 'https://instagram.com/',
      isActive: true,
    };
    updateForm({ socialAccounts: [...socialAccounts, newAcc] });
  };

  const handleUpdateSocialAccount = (id: string, patch: Partial<SocialAccountItem>) => {
    const updated = socialAccounts.map(acc => (acc.id === id ? { ...acc, ...patch } : acc));
    updateForm({ socialAccounts: updated });
  };

  const handleRemoveSocialAccount = (id: string) => {
    updateForm({ socialAccounts: socialAccounts.filter(acc => acc.id !== id) });
  };

  const handleTestGitHub = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    try {
      const res = await githubSync.testConnection();
      setSyncStatus({ type: res.success ? 'success' : 'error', text: res.message });
    } catch (e: any) {
      setSyncStatus({ type: 'error', text: e.message || 'فشل الاتصال' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePushGitHub = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    try {
      const res = await githubSync.publishToGitHub();
      setSyncStatus({ type: res.success ? 'success' : 'error', text: res.message });
    } catch (e: any) {
      setSyncStatus({ type: 'error', text: e.message || 'فشلت المزامنة' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePullGitHub = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    try {
      const res = await githubSync.pullFromRemote();
      if (res.success) {
        setIsDirty(false);
      }
      setSyncStatus({ type: res.success ? 'success' : 'error', text: res.message });
    } catch (e: any) {
      setSyncStatus({ type: 'error', text: e.message || 'فشل السحب' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingAndSyncing(true);
    setSaveMessage(null);

    const cleanedPhones = (formData.additionalPhones || []).map(p => p.trim()).filter(Boolean);
    const cleanedWhatsapps = (formData.additionalWhatsapps || [])
      .map(w => ({ ...w, label: w.label.trim() || 'واتساب', number: w.number.trim() }))
      .filter(w => Boolean(w.number));
    const cleanedSocials = (formData.socialAccounts || []).filter(a => Boolean(a.url.trim()));

    const payload: Partial<SiteSettings> = {
      ...formData,
      phone: formData.phone.trim(),
      whatsapp: formData.whatsapp.trim(),
      additionalPhones: cleanedPhones,
      additionalWhatsapps: cleanedWhatsapps,
      socialAccounts: cleanedSocials,
      address: formData.address.trim(),
      workingHours: formData.workingHours.trim(),
    };

    adminStore.updateSettings(payload);
    setIsDirty(false);

    try {
      const syncRes = await adminStore.triggerImmediateRemoteSync();
      if (syncRes.success) {
        setSaveMessage({
          type: 'success',
          text: 'تم حفظ ونشر جميع الأرقام والحسابات للموقع ولكافة الأجهزة بنجاح!',
        });
      } else {
        setSaveMessage({
          type: 'success',
          text: 'تم حفظ التعديلات محلياً! اضغط "نشر للمستودع" إذا لم تكن المزامنة التلقائية مفعلة.',
        });
      }
    } catch {
      setSaveMessage({
        type: 'success',
        text: 'تم الحفظ بنجاح، وجاري مزامنة التعديلات...',
      });
    } finally {
      setIsSavingAndSyncing(false);
      setTimeout(() => setSaveMessage(null), 5000);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinMessage(null);

    if (!adminStore.verifyPin(currentPin)) {
      setPinMessage({ type: 'error', text: 'رمز المرور الحالي غير صحيح!' });
      return;
    }
    if (newPin.trim().length < 4) {
      setPinMessage({ type: 'error', text: 'يجب أن يتكون رمز المرور الجديد من 4 خانات على الأقل!' });
      return;
    }
    if (newPin !== confirmPin) {
      setPinMessage({ type: 'error', text: 'الرمز الجديد وتأكيده غير متطابقين!' });
      return;
    }

    if (adminStore.changePin(newPin)) {
      setPinMessage({ type: 'success', text: 'تم تغيير رمز مرور لوحة التحكم بنجاح!' });
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setTimeout(() => setPinMessage(null), 4000);
    }
  };

  return (
    <div className="max-w-4xl space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-brand-ivory font-arabic">
          الحسابات وأرقام التواصل والإعدادات
        </h2>
        <p className="text-xs text-brand-ivory/60">
          تعديل أرقام الهواتف والواتساب، إدارة الحسابات الرسمية، إضافة حسابات تواصل جديدة، والمزامنة الفورية مع الموقع
        </p>
      </div>

      {saveMessage && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
            saveMessage.type === 'success'
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
          }`}
        >
          <CheckCircle size={18} weight="fill" />
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form
        onSubmit={handleSettingsSubmit}
        className="p-6 rounded-2xl bg-brand-surface border border-brand-gold/20 space-y-8 shadow-md"
      >
        {/* 1. Phones & WhatsApp */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-brand-ivory flex items-center gap-2 border-b border-brand-gold/15 pb-3">
            <Phone size={18} className="text-brand-gold" weight="duotone" />
            <span>أرقام الهواتف والواتساب</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-brand-ivory/90">رقم الهاتف الأساسي</label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => updateForm({ phone: e.target.value })}
                dir="ltr"
                className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-brand-ivory/90">
                رقم الواتساب الرئيسي (مع كود الدولة 218)
              </label>
              <input
                type="text"
                value={formData.whatsapp}
                onChange={e => updateForm({ whatsapp: e.target.value })}
                dir="ltr"
                placeholder="218945919679"
                className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
              />
            </div>
          </div>

          {/* Additional Phones */}
          <div className="p-4 rounded-xl bg-black/30 border border-brand-gold/15 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-brand-champagne">أرقام هاتف إضافية بالموقع</span>
              <button
                type="button"
                onClick={handleAddPhone}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-gold/15 border border-brand-gold/30 text-brand-gold hover:bg-brand-gold/25 text-[11px] font-bold transition-all"
              >
                <PlusCircle size={14} weight="bold" />
                <span>إضافة رقم هاتف</span>
              </button>
            </div>

            {additionalPhones.length === 0 ? (
              <p className="text-[11px] text-brand-ivory/45">لا توجد أرقام إضافية حالياً.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {additionalPhones.map((num, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={num}
                      onChange={e => handleChangePhone(idx, e.target.value)}
                      dir="ltr"
                      placeholder="09X XXXXXXX"
                      className="flex-1 px-3.5 py-2 bg-black/40 border border-brand-gold/25 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhone(idx)}
                      className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30"
                      title="حذف الرقم"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Additional WhatsApps */}
          <div className="p-4 rounded-xl bg-black/30 border border-emerald-500/20 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <WhatsappLogo size={15} weight="fill" />
                <span>أرقام واتساب إضافية (اختياري للفروع أو المبيعات)</span>
              </span>
              <button
                type="button"
                onClick={handleAddWhatsapp}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 text-[11px] font-bold transition-all"
              >
                <PlusCircle size={14} weight="bold" />
                <span>إضافة رقم واتساب آخر</span>
              </button>
            </div>

            {additionalWhatsapps.length === 0 ? (
              <p className="text-[11px] text-brand-ivory/45">
                يمكنك إضافة رقم واتساب إضافي (مثلاً: واتساب فرع طرابلس أو بنغازي) ليظهر في صفحة التواصل.
              </p>
            ) : (
              <div className="space-y-2.5">
                {additionalWhatsapps.map(item => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-black/40 border border-white/10"
                  >
                    <input
                      type="text"
                      value={item.label}
                      onChange={e => handleUpdateWhatsapp(item.id, { label: e.target.value })}
                      placeholder="الوصف (مثلاً: واتساب بنغازي)"
                      className="sm:col-span-5 px-3 py-2 bg-black/40 border border-brand-gold/25 rounded-lg text-xs text-brand-ivory focus:outline-none focus:border-brand-gold"
                    />
                    <input
                      type="text"
                      value={item.number}
                      onChange={e => handleUpdateWhatsapp(item.id, { number: e.target.value })}
                      dir="ltr"
                      placeholder="2189XXXXXXXX"
                      className="sm:col-span-5 px-3 py-2 bg-black/40 border border-brand-gold/25 rounded-lg text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold"
                    />
                    <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateWhatsapp(item.id, { isActive: !item.isActive })}
                        className={`p-2 rounded-lg border text-xs ${
                          item.isActive
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-white/5 text-brand-ivory/40 border-white/10'
                        }`}
                        title={item.isActive ? 'مفعل' : 'مخفي'}
                      >
                        {item.isActive ? <Eye size={14} /> : <EyeSlash size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveWhatsapp(item.id)}
                        className="p-2 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30"
                        title="حذف"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2. Social Accounts & Add Another Account */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-gold/15 pb-3">
            <h3 className="text-sm font-bold text-brand-ivory flex items-center gap-2">
              <ShareNetwork size={18} className="text-brand-gold" weight="duotone" />
              <span>حسابات التواصل الاجتماعي (إمكانية التعديل وإضافة حسابات جديدة)</span>
            </h3>

            <button
              type="button"
              onClick={handleAddSocialAccount}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-gold/20 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold/30 text-xs font-bold transition-all"
            >
              <PlusCircle size={15} weight="bold" />
              <span>إضافة حساب آخر</span>
            </button>
          </div>

          <div className="space-y-3">
            {socialAccounts.map(acc => (
              <div
                key={acc.id}
                className={`p-3.5 rounded-xl border transition-all space-y-3 ${
                  acc.isActive
                    ? 'bg-black/35 border-brand-gold/25'
                    : 'bg-black/20 border-white/10 opacity-60'
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  {/* Platform Select */}
                  <div className="sm:col-span-3 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-black/50 border border-brand-gold/25 flex items-center justify-center shrink-0">
                      <SocialPlatformIcon platform={acc.platform} size={16} />
                    </div>
                    <select
                      value={acc.platform}
                      onChange={e =>
                        handleUpdateSocialAccount(acc.id, {
                          platform: e.target.value as SocialPlatform,
                        })
                      }
                      className="w-full px-2.5 py-2 bg-black/50 border border-brand-gold/25 rounded-lg text-xs text-brand-ivory focus:outline-none focus:border-brand-gold"
                    >
                      {(Object.keys(SOCIAL_PLATFORM_LABELS) as SocialPlatform[]).map(p => (
                        <option key={p} value={p} className="bg-neutral-900 text-white">
                          {SOCIAL_PLATFORM_LABELS[p]}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Display Label */}
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      value={acc.label}
                      onChange={e => handleUpdateSocialAccount(acc.id, { label: e.target.value })}
                      placeholder="اسم الحساب الظاهر"
                      className="w-full px-3 py-2 bg-black/40 border border-brand-gold/25 rounded-lg text-xs text-brand-ivory focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  {/* URL */}
                  <div className="sm:col-span-4">
                    <input
                      type="url"
                      value={acc.url}
                      onChange={e => handleUpdateSocialAccount(acc.id, { url: e.target.value })}
                      dir="ltr"
                      placeholder="https://..."
                      className="w-full px-3 py-2 bg-black/40 border border-brand-gold/25 rounded-lg text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  {/* Toggle + Delete */}
                  <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleUpdateSocialAccount(acc.id, { isActive: !acc.isActive })}
                      className={`p-2 rounded-lg border transition-colors ${
                        acc.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-white/5 text-brand-ivory/40 border-white/10'
                      }`}
                      title={acc.isActive ? 'ظاهر في الموقع' : 'مخفي'}
                    >
                      {acc.isActive ? <Eye size={15} /> : <EyeSlash size={15} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveSocialAccount(acc.id)}
                      className="p-2 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30"
                      title="حذف الحساب"
                    >
                      <Trash size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. General Address Summary & Working Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-brand-gold/15">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-semibold text-brand-ivory/90">
              ملخص العناوين والفروع (للتفصيل الكامل استخدم تبويب "المواقع والفروع")
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={e => updateForm({ address: e.target.value })}
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-semibold text-brand-ivory/90">مواعيد وساعات العمل الرسمية</label>
            <input
              type="text"
              value={formData.workingHours}
              onChange={e => updateForm({ workingHours: e.target.value })}
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSavingAndSyncing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-brand-gold to-amber-500 text-brand-dark hover:brightness-110 shadow-lg shadow-brand-gold/20 transition-all disabled:opacity-60"
          >
            {isSavingAndSyncing ? (
              <>
                <CircleNotch size={16} className="animate-spin" />
                <span>جاري الحفظ والنشر...</span>
              </>
            ) : (
              <>
                <FloppyDisk size={16} weight="bold" />
                <span>حفظ ونشر الإعدادات للموقع</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Security & PIN Settings */}
      <form
        onSubmit={handlePinSubmit}
        className="p-6 rounded-2xl bg-brand-surface border border-brand-gold/20 space-y-6 shadow-md"
      >
        <h3 className="text-sm font-bold text-brand-ivory flex items-center gap-2 border-b border-brand-gold/15 pb-3">
          <Key size={18} className="text-brand-gold" weight="duotone" />
          <span>تغيير رمز المرور السري (Admin PIN)</span>
        </h3>

        {pinMessage && (
          <div
            className={`p-3.5 rounded-xl text-xs font-bold ${
              pinMessage.type === 'success'
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
            }`}
          >
            {pinMessage.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-brand-ivory/90">رمز المرور الحالي</label>
            <input
              type="password"
              value={currentPin}
              onChange={e => setCurrentPin(e.target.value)}
              placeholder="الرمز الحالي"
              dir="ltr"
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-brand-ivory/90">رمز المرور الجديد</label>
            <input
              type="password"
              value={newPin}
              onChange={e => setNewPin(e.target.value)}
              placeholder="4 خانات على الأقل"
              dir="ltr"
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-brand-ivory/90">تأكيد الرمز الجديد</label>
            <input
              type="password"
              value={confirmPin}
              onChange={e => setConfirmPin(e.target.value)}
              placeholder="أعد إدخال الرمز"
              dir="ltr"
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
              required
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs bg-black/40 border border-brand-gold/30 text-brand-champagne hover:bg-brand-gold/15 transition-all"
          >
            <Key size={16} weight="bold" />
            <span>تحديث رمز المرور</span>
          </button>
        </div>
      </form>

      {/* GitHub Synchronization Card */}
      <div className="p-6 rounded-2xl bg-brand-surface border border-brand-gold/25 space-y-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-gold/15 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <GitBranch size={20} weight="duotone" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-brand-ivory">
                المزامنة والنشر التلقائي مع مستودع GitHub
              </h3>
              <p className="text-[11px] text-brand-ivory/60">
                ربط لوحة التحكم مباشرة مع المستودع ليتم نشر أي تعديل أو صورة تقوم برفعها لجميع الأجهزة فوراً
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {formData.lastSyncTime && (
              <span className="text-[11px] font-mono text-brand-gold bg-brand-gold/10 px-2.5 py-1 rounded-lg">
                آخر مزامنة: {new Date(formData.lastSyncTime).toLocaleTimeString('ar-LY')}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                const val = !formData.autoSyncToGithub;
                updateForm({ autoSyncToGithub: val });
                adminStore.updateSettings({ autoSyncToGithub: val });
              }}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                formData.autoSyncToGithub
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-black/40 border-brand-gold/30 text-brand-ivory/50'
              }`}
            >
              <span
                className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                  formData.autoSyncToGithub
                    ? 'bg-emerald-500 justify-end'
                    : 'bg-brand-ivory/25 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow" />
              </span>
              <span>{formData.autoSyncToGithub ? 'النشر التلقائي مُفعّل' : 'النشر التلقائي مُعطّل'}</span>
            </button>
          </div>
        </div>

        {syncStatus && (
          <div
            className={`p-3.5 rounded-xl text-xs flex items-center gap-2 font-medium ${
              syncStatus.type === 'success'
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
            }`}
          >
            {syncStatus.type === 'success' ? (
              <CheckCircle size={18} weight="fill" className="text-emerald-400 shrink-0" />
            ) : (
              <WarningCircle size={18} weight="fill" className="text-rose-400 shrink-0" />
            )}
            <span>{syncStatus.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-brand-ivory/90">
                رمز الوصول الشخصي (GitHub Personal Access Token)
              </label>
              {formData.githubToken && (
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-sans font-bold">
                  ✓ متصل ومضبوط تلقائياً
                </span>
              )}
            </div>
            <input
              type="password"
              value={formData.githubToken || ''}
              onChange={e => {
                const val = e.target.value;
                updateForm({ githubToken: val });
                adminStore.updateSettings({ githubToken: val });
              }}
              placeholder="GitHub Token..."
              dir="ltr"
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-brand-ivory/90">المستودع (Repository)</label>
            <input
              type="text"
              value={formData.githubRepo || 'almagdly/almagdly.github.io'}
              onChange={e => {
                const val = e.target.value;
                updateForm({ githubRepo: val });
                adminStore.updateSettings({ githubRepo: val });
              }}
              dir="ltr"
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-brand-ivory/90">الفرع (Branch)</label>
            <input
              type="text"
              value={formData.githubBranch || 'main'}
              onChange={e => {
                const val = e.target.value;
                updateForm({ githubBranch: val });
                adminStore.updateSettings({ githubBranch: val });
              }}
              dir="ltr"
              className="w-full px-4 py-2.5 bg-black/40 border border-brand-gold/30 rounded-xl text-xs font-mono text-brand-ivory focus:outline-none focus:border-brand-gold transition-all"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-brand-gold/15">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleTestGitHub}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-black/40 border border-brand-gold/30 text-brand-champagne hover:bg-brand-gold/15 disabled:opacity-50 transition-all"
            >
              <ShieldCheck size={16} />
              <span>اختبار الاتصال بالمستودع</span>
            </button>

            <button
              type="button"
              disabled={isSyncing}
              onClick={handlePullGitHub}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-black/40 border border-brand-gold/30 text-brand-champagne hover:bg-brand-gold/15 disabled:opacity-50 transition-all"
            >
              <ArrowClockwise size={16} />
              <span>سحب أحدث بيانات من المستودع</span>
            </button>
          </div>

          <button
            type="button"
            disabled={isSyncing}
            onClick={handlePushGitHub}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:brightness-110 shadow-lg shadow-emerald-900/30 disabled:opacity-50 transition-all"
          >
            {isSyncing ? (
              <>
                <CircleNotch size={16} className="animate-spin" />
                <span>جاري النشر...</span>
              </>
            ) : (
              <>
                <CloudArrowUp size={16} weight="bold" />
                <span>نشر وحفظ التعديلات في المستودع الآن</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
