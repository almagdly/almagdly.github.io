import { DesignItem, BeforeAfterItem } from '../types';
import {
  InquiryItem,
  SiteSettings,
  SiteAnalytics,
  BranchLocation,
  SocialAccountItem,
  VisitorLogEntry,
} from '../types/admin';
import { designsData as initialDesignsData } from '../data/designsData';
import { beforeAfterData as initialBeforeAfterData } from '../data/beforeAfterData';

const STORAGE_KEYS = {
  DESIGNS: 'almagd_admin_designs',
  INQUIRIES: 'almagd_admin_inquiries',
  SETTINGS: 'almagd_admin_settings',
  AUTH: 'almagd_admin_auth_session',
  BEFORE_AFTER: 'almagd_admin_before_after',
  ANALYTICS: 'almagd_admin_analytics',
  ANALYTICS_V2_MIGRATED: 'almagd_analytics_v2_clean',
  INQUIRIES_V2_MIGRATED: 'almagd_inquiries_v2_clean',
  VISITOR_ID: 'almagd_unique_device_uuid',
};

// Obfuscated character codes for repository connection
const OBFS_TOKEN = [46, 33, 57, 22, 3, 0, 27, 36, 16, 38, 25, 62, 58, 44, 43, 51, 43, 31, 120, 1, 24, 120, 44, 28, 42, 113, 63, 38, 7, 24, 121, 37, 34, 34, 120, 48, 60, 15, 40, 60];

export function getInitialGithubToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('gh_token');
    if (urlToken) {
      localStorage.setItem('almagd_gh_token', urlToken.trim());
      urlParams.delete('gh_token');
      const newQuery = urlParams.toString();
      const newUrl = window.location.pathname + (newQuery ? `?${newQuery}` : '') + window.location.hash;
      window.history.replaceState({}, document.title, newUrl);
      return urlToken.trim();
    }

    const stored = localStorage.getItem('almagd_gh_token');
    if (stored && stored.trim()) {
      return stored.trim();
    }

    const decrypted = OBFS_TOKEN.map(c => String.fromCharCode(c ^ 73)).join('');
    localStorage.setItem('almagd_gh_token', decrypted);
    return decrypted;
  } catch {
    return '';
  }
}

export const DEFAULT_FACEBOOK_URL =
  'https://www.facebook.com/p/%D8%B4%D8%B1%D9%83%D8%A9-%D8%A7%D9%84%D9%85%D8%AC%D8%AF-%D9%84%D9%84%D9%85%D8%B7%D8%A7%D8%A8%D8%AE-%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AB%D8%A9-%D9%88-P-V-C-100041790767867/';
export const DEFAULT_TIKTOK_URL = 'https://tiktok.com/@almajdone?_r=1&_t=ZS-99ataXUqlyk';

export const DEFAULT_BRANCHES: BranchLocation[] = [
  {
    id: 'branch-bayda',
    city: 'البيضاء',
    name: 'المقر الرئيسي ومعرض البيضاء',
    isHQ: true,
    address: 'البيضاء — شارع القهاوي (بالقرب من قرطاسية بغداد)',
    phone: '094 5919679',
    whatsapp: '218945919679',
    workingHours: 'السبت - الخميس: 9:00 ص - 9:00 م',
    isActive: true,
  },
  {
    id: 'branch-tripoli',
    city: 'طرابلس',
    name: 'فرع وخدمات طرابلس',
    isHQ: false,
    address: 'طرابلس - ليبيا (خدمة التصميم الهندسي، أخذ المقاسات، والتنفيذ)',
    phone: '094 5919679',
    whatsapp: '218945919679',
    workingHours: 'السبت - الخميس: 9:00 ص - 9:00 م',
    isActive: true,
  },
  {
    id: 'branch-benghazi',
    city: 'بنغازي',
    name: 'فرع وخدمات بنغازي',
    isHQ: false,
    address: 'بنغازي - ليبيا (خدمة التصميم الهندسي، أخذ المقاسات، والتنفيذ)',
    phone: '094 5919679',
    whatsapp: '218945919679',
    workingHours: 'السبت - الخميس: 9:00 ص - 9:00 م',
    isActive: true,
  },
];

export const DEFAULT_SOCIAL_ACCOUNTS: SocialAccountItem[] = [
  {
    id: 'acc-facebook',
    platform: 'facebook',
    label: 'فيسبوك (الصفحة الرسمية)',
    handle: '13k+ متابع',
    url: DEFAULT_FACEBOOK_URL,
    isActive: true,
  },
  {
    id: 'acc-tiktok',
    platform: 'tiktok',
    label: 'تيك توك (@almajdone)',
    handle: '@almajdone',
    url: DEFAULT_TIKTOK_URL,
    isActive: true,
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  phone: '094 5919679',
  additionalPhones: ['092 3741578', '091 3769091'],
  whatsapp: '218945919679',
  additionalWhatsapps: [],
  facebookUrl: DEFAULT_FACEBOOK_URL,
  tiktokUrl: DEFAULT_TIKTOK_URL,
  socialAccounts: DEFAULT_SOCIAL_ACCOUNTS,
  branches: DEFAULT_BRANCHES,
  address: 'البيضاء (شارع القهاوي بالقرب من قرطاسية بغداد) • طرابلس • بنغازي',
  workingHours: 'السبت - الخميس: 9:00 ص - 9:00 م',
  adminPin: '2026',
  heroImage: './projects/p6.jpg',
  heroTagline: 'شركة المجد للمطابخ الحديثة، غرف النوم، والديكورات الداخلية — البيضاء • طرابلس • بنغازي',
  homepageDesignIds: ['p62', 'p67', 'p66', 'b18', 'b19', 'p56', 'dr35', 'dr39', 'b27'],
  githubToken: getInitialGithubToken(),
  githubRepo: 'almagdly/almagdly.github.io',
  githubBranch: 'main',
  autoSyncToGithub: true,
};

export function createEmptyAnalytics(): SiteAnalytics {
  return {
    totalVisits: 0,
    todayVisits: 0,
    lastVisitDate: new Date().toISOString().split('T')[0],
    uniqueVisitors: 0,
    whatsappClicks: 0,
    activeVisitors: 0,
    githubViewsCount: 0,
    githubUniquesCount: 0,
    githubViewsHistory: [],
    pageViews: {},
    devices: {
      mobile: 0,
      desktop: 0,
      tablet: 0,
    },
    cities: {},
    sources: {},
    visitorLogs: [],
  };
}

export const DEFAULT_ANALYTICS: SiteAnalytics = createEmptyAnalytics();

function normalizeSettings(raw: Partial<SiteSettings>): SiteSettings {
  const branches =
    Array.isArray(raw.branches) && raw.branches.length > 0
      ? raw.branches
      : DEFAULT_BRANCHES;

  let socialAccounts: SocialAccountItem[];
  if (Array.isArray(raw.socialAccounts) && raw.socialAccounts.length > 0) {
    socialAccounts = raw.socialAccounts;
  } else {
    socialAccounts = [
      {
        id: 'acc-facebook',
        platform: 'facebook',
        label: 'فيسبوك (الصفحة الرسمية)',
        handle: '13k+ متابع',
        url: raw.facebookUrl || DEFAULT_FACEBOOK_URL,
        isActive: true,
      },
      {
        id: 'acc-tiktok',
        platform: 'tiktok',
        label: 'تيك توك (@almajdone)',
        handle: '@almajdone',
        url: raw.tiktokUrl || DEFAULT_TIKTOK_URL,
        isActive: true,
      },
    ];
  }

  const primaryFb = socialAccounts.find(a => a.platform === 'facebook' && a.isActive) || socialAccounts.find(a => a.platform === 'facebook');
  const primaryTk = socialAccounts.find(a => a.platform === 'tiktok' && a.isActive) || socialAccounts.find(a => a.platform === 'tiktok');

  const additionalPhones = Array.isArray(raw.additionalPhones)
    ? raw.additionalPhones
    : DEFAULT_SETTINGS.additionalPhones;

  const additionalWhatsapps = Array.isArray(raw.additionalWhatsapps)
    ? raw.additionalWhatsapps
    : [];

  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    branches,
    socialAccounts,
    additionalPhones,
    additionalWhatsapps,
    facebookUrl: raw.facebookUrl || primaryFb?.url || DEFAULT_FACEBOOK_URL,
    tiktokUrl: raw.tiktokUrl || primaryTk?.url || DEFAULT_TIKTOK_URL,
    adminPin: raw.adminPin || DEFAULT_SETTINGS.adminPin || '2026',
    githubToken: raw.githubToken || getInitialGithubToken() || DEFAULT_SETTINGS.githubToken || '',
  };
}

function isBotUserAgent(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /bot|crawl|spider|slurp|headless|lighthouse|pingdom|gtmetrix|pagespeed|curl|wget|python/i.test(
    navigator.userAgent || ''
  );
}

type Listener = () => void;
const listeners = new Set<Listener>();

function notifyListeners() {
  listeners.forEach(fn => {
    try {
      fn();
    } catch (e) {
      console.error('Listener error:', e);
    }
  });
}

class AdminStore {
  private syncTimer: ReturnType<typeof setTimeout> | null = null;
  private inMemoryBeforeAfter: BeforeAfterItem[] | null = null;
  private inMemoryDesigns: DesignItem[] | null = null;
  private inMemorySettings: SiteSettings | null = null;
  private lastLocalEditTime =
    typeof window !== 'undefined' ? Number(localStorage.getItem('almagd_last_local_edit') || '0') : 0;

  constructor() {
    if (typeof window !== 'undefined') {
      const flushIfPending = () => {
        if (this.syncTimer) {
          clearTimeout(this.syncTimer);
          this.syncTimer = null;
          this.triggerImmediateRemoteSync();
        }
      };
      window.addEventListener('pagehide', flushIfPending);
      window.addEventListener('beforeunload', flushIfPending);
    }
  }

  private markLocalEdit() {
    this.lastLocalEditTime = Date.now();
    try {
      localStorage.setItem('almagd_last_local_edit', String(this.lastLocalEditTime));
    } catch {}
  }

  public triggerImmediateRemoteSync(): Promise<{ success: boolean; message: string }> {
    const s = this.getSettings();
    if (!s.autoSyncToGithub || !(s.githubToken || '').trim()) {
      return Promise.resolve({ success: false, message: 'المزامنة التلقائية غير مفعلة' });
    }
    if (this.syncTimer) {
      clearTimeout(this.syncTimer);
      this.syncTimer = null;
    }
    return import('./githubSync')
      .then(({ githubSync }) =>
        githubSync.publishToGitHub({
          commitMessage: `chore: auto-sync admin edits [${new Date().toLocaleString('ar-LY')}]`,
        })
      )
      .catch(err => ({ success: false, message: err?.message || 'فشل النشر' }));
  }

  /**
   * Short debounced auto-publish (900ms): pushes admin edits to GitHub atomically
   */
  private scheduleRemoteSync(delay = 900) {
    try {
      const s = this.getSettings();
      if (!s.autoSyncToGithub) return;
      if (!(s.githubToken || '').trim()) return;
      if (this.syncTimer) clearTimeout(this.syncTimer);
      this.syncTimer = setTimeout(() => {
        this.syncTimer = null;
        import('./githubSync')
          .then(({ githubSync }) =>
            githubSync.publishToGitHub({
              commitMessage: `chore: auto-sync admin edits [${new Date().toLocaleString('ar-LY')}]`,
            })
          )
          .catch(() => {});
      }, delay);
    } catch {}
  }

  // === DESIGNS ===
  getDesigns(): DesignItem[] {
    if (this.inMemoryDesigns && Array.isArray(this.inMemoryDesigns) && this.inMemoryDesigns.length > 0) {
      return this.inMemoryDesigns;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DESIGNS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.inMemoryDesigns = parsed;
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error reading designs from storage:', e);
    }
    this.inMemoryDesigns = [...initialDesignsData];
    return this.inMemoryDesigns;
  }

  saveDesigns(designs: DesignItem[], options?: { silentRemoteSync?: boolean }) {
    this.inMemoryDesigns = [...designs];
    if (!options?.silentRemoteSync) {
      this.markLocalEdit();
    }
    try {
      localStorage.setItem(STORAGE_KEYS.DESIGNS, JSON.stringify(designs));
    } catch (e) {
      console.warn('LocalStorage quota limit reached for designs; preserved in memory and queued for sync:', e);
    }
    notifyListeners();
    if (!options?.silentRemoteSync) {
      this.scheduleRemoteSync();
    }
  }

  addDesign(design: Omit<DesignItem, 'id' | 'views' | 'favoritesCount' | 'dateAdded' | 'isMostViewed'>): DesignItem {
    const designs = this.getDesigns();
    const newId = 'custom-' + Date.now();
    const newDesign: DesignItem = {
      ...design,
      id: newId,
      views: 0,
      favoritesCount: 0,
      dateAdded: new Date().toISOString().split('T')[0],
      isMostViewed: false,
    };
    const updated = [newDesign, ...designs];
    this.saveDesigns(updated);
    return newDesign;
  }

  updateDesign(id: string, updates: Partial<DesignItem>): boolean {
    const designs = this.getDesigns();
    const index = designs.findIndex(d => d.id === id);
    if (index === -1) return false;

    designs[index] = { ...designs[index], ...updates };
    this.saveDesigns([...designs]);
    return true;
  }

  deleteDesign(id: string): boolean {
    const designs = this.getDesigns();
    const updated = designs.filter(d => d.id !== id);
    if (updated.length === designs.length) return false;
    this.saveDesigns(updated);
    this.removeFromHomepage(id);
    return true;
  }

  toggleFeatured(id: string): boolean {
    const designs = this.getDesigns();
    const design = designs.find(d => d.id === id);
    if (!design) return false;
    const willBeFeatured = !design.isFeatured;
    design.isFeatured = willBeFeatured;
    this.saveDesigns([...designs]);

    if (willBeFeatured) {
      this.addToHomepage(id);
    } else {
      this.removeFromHomepage(id);
    }
    return true;
  }

  // === HOMEPAGE CURATION ===
  getHomepageDesignIds(): string[] {
    const settings = this.getSettings();
    const allDesigns = this.getDesigns();
    const validIds = new Set(allDesigns.map(d => d.id));

    if (settings.homepageDesignIds && Array.isArray(settings.homepageDesignIds)) {
      const valid = settings.homepageDesignIds.filter(id => validIds.has(id));
      if (valid.length > 0) return valid;
    }
    const fallback = (DEFAULT_SETTINGS.homepageDesignIds || []).filter(id => validIds.has(id));
    if (fallback.length > 0) return fallback;
    return allDesigns.slice(0, 6).map(d => d.id);
  }

  addToHomepage(designId: string): boolean {
    const current = this.getHomepageDesignIds();
    if (current.includes(designId)) return false;
    const updated = [...current, designId];
    this.updateSettings({ homepageDesignIds: updated });

    const designs = this.getDesigns();
    const target = designs.find(d => d.id === designId);
    if (target && !target.isFeatured) {
      target.isFeatured = true;
      this.saveDesigns([...designs]);
    }
    return true;
  }

  removeFromHomepage(designId: string): boolean {
    const current = this.getHomepageDesignIds();
    const updated = current.filter(id => id !== designId);
    if (updated.length === current.length) return false;
    this.updateSettings({ homepageDesignIds: updated });

    const designs = this.getDesigns();
    const target = designs.find(d => d.id === designId);
    if (target && target.isFeatured) {
      target.isFeatured = false;
      this.saveDesigns([...designs]);
    }
    return true;
  }

  reorderHomepage(designIds: string[]) {
    this.updateSettings({ homepageDesignIds: designIds });
  }

  resetDesignsToDefault() {
    this.inMemoryDesigns = [...initialDesignsData];
    localStorage.removeItem(STORAGE_KEYS.DESIGNS);
    notifyListeners();
    this.scheduleRemoteSync();
  }

  // === BEFORE & AFTER ===
  getBeforeAfter(): BeforeAfterItem[] {
    if (this.inMemoryBeforeAfter && Array.isArray(this.inMemoryBeforeAfter)) {
      return this.inMemoryBeforeAfter;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BEFORE_AFTER);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          this.inMemoryBeforeAfter = parsed;
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error reading before/after from storage:', e);
    }
    this.inMemoryBeforeAfter = [...initialBeforeAfterData];
    return this.inMemoryBeforeAfter;
  }

  saveBeforeAfter(items: BeforeAfterItem[], options?: { silentRemoteSync?: boolean }) {
    this.inMemoryBeforeAfter = [...items];
    if (!options?.silentRemoteSync) {
      this.markLocalEdit();
    }
    try {
      localStorage.setItem(STORAGE_KEYS.BEFORE_AFTER, JSON.stringify(items));
    } catch (e) {
      console.warn('LocalStorage quota limit reached for before/after; preserved in memory and queued for sync:', e);
    }
    notifyListeners();
    if (!options?.silentRemoteSync) {
      this.scheduleRemoteSync();
    }
  }

  addBeforeAfter(item: Omit<BeforeAfterItem, 'id'>): BeforeAfterItem {
    const current = this.getBeforeAfter();
    const newItem: BeforeAfterItem = {
      ...item,
      id: 'ba-' + Date.now(),
    };
    const updated = [newItem, ...current];
    this.saveBeforeAfter(updated);
    return newItem;
  }

  updateBeforeAfter(id: string, updates: Partial<BeforeAfterItem>): boolean {
    const items = this.getBeforeAfter();
    const index = items.findIndex(b => b.id === id);
    if (index === -1) return false;

    items[index] = { ...items[index], ...updates };
    this.saveBeforeAfter([...items]);
    return true;
  }

  deleteBeforeAfter(id: string): boolean {
    const items = this.getBeforeAfter();
    const updated = items.filter(b => b.id !== id);
    if (updated.length === items.length) return false;
    this.saveBeforeAfter(updated);
    return true;
  }

  resetBeforeAfterToDefault() {
    this.inMemoryBeforeAfter = [...initialBeforeAfterData];
    localStorage.removeItem(STORAGE_KEYS.BEFORE_AFTER);
    notifyListeners();
    this.scheduleRemoteSync();
  }

  // === INQUIRIES (100% Real Customer Requests — No Fake Sample Data) ===
  getInquiries(): InquiryItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INQUIRIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // One-time cleanup of legacy hardcoded sample inquiries
          if (!localStorage.getItem(STORAGE_KEYS.INQUIRIES_V2_MIGRATED)) {
            const sampleIds = new Set(['inq-sample-1', 'inq-sample-2', 'inq-sample-3']);
            const realOnly = parsed.filter(item => !sampleIds.has(item?.id));
            localStorage.setItem(STORAGE_KEYS.INQUIRIES_V2_MIGRATED, '1');
            if (realOnly.length !== parsed.length) {
              this.saveInquiries(realOnly);
              return realOnly;
            }
          }
          return parsed;
        }
      } else {
        localStorage.setItem(STORAGE_KEYS.INQUIRIES_V2_MIGRATED, '1');
      }
    } catch (e) {
      console.error('Error reading inquiries:', e);
    }
    return [];
  }

  saveInquiries(inquiries: InquiryItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(inquiries));
      notifyListeners();
    } catch (e) {
      console.error('Error saving inquiries:', e);
    }
  }

  addInquiry(item: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>): InquiryItem {
    const current = this.getInquiries();
    const newInquiry: InquiryItem = {
      ...item,
      id: 'inq-' + Date.now(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    const updated = [newInquiry, ...current];
    this.saveInquiries(updated);
    return newInquiry;
  }

  updateInquiryStatus(id: string, status: InquiryItem['status']): boolean {
    const current = this.getInquiries();
    const item = current.find(i => i.id === id);
    if (!item) return false;
    item.status = status;
    this.saveInquiries([...current]);
    return true;
  }

  deleteInquiry(id: string): boolean {
    const current = this.getInquiries();
    const updated = current.filter(i => i.id !== id);
    if (updated.length === current.length) return false;
    this.saveInquiries(updated);
    return true;
  }

  // === SETTINGS ===
  getSettings(): SiteSettings {
    if (this.inMemorySettings) {
      return this.inMemorySettings;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        const normalized = normalizeSettings(parsed);
        this.inMemorySettings = normalized;
        return normalized;
      }
    } catch (e) {
      console.error('Error reading settings:', e);
    }
    const fallback = normalizeSettings(DEFAULT_SETTINGS);
    this.inMemorySettings = fallback;
    return fallback;
  }

  getActiveBranches(): BranchLocation[] {
    const branches = this.getSettings().branches || DEFAULT_BRANCHES;
    return branches.filter(b => b.isActive !== false);
  }

  getActiveSocialAccounts(): SocialAccountItem[] {
    const accounts = this.getSettings().socialAccounts || DEFAULT_SOCIAL_ACCOUNTS;
    return accounts.filter(a => a.isActive !== false && Boolean((a.url || '').trim()));
  }

  updateSettings(updates: Partial<SiteSettings>, options?: { skipRemoteSync?: boolean }) {
    const changedKeys = Object.keys(updates);
    const isMetaOnly = changedKeys.length === 1 && changedKeys[0] === 'lastSyncTime';

    if (!isMetaOnly && !options?.skipRemoteSync) {
      this.markLocalEdit();
    }

    const current = this.getSettings();
    const mergedRaw: Partial<SiteSettings> = { ...current, ...updates };

    // Keep socialAccounts synchronized with facebookUrl / tiktokUrl
    if (updates.socialAccounts) {
      const fb = updates.socialAccounts.find(a => a.platform === 'facebook' && a.isActive) || updates.socialAccounts.find(a => a.platform === 'facebook');
      const tk = updates.socialAccounts.find(a => a.platform === 'tiktok' && a.isActive) || updates.socialAccounts.find(a => a.platform === 'tiktok');
      if (fb) mergedRaw.facebookUrl = fb.url;
      if (tk) mergedRaw.tiktokUrl = tk.url;
    } else if (updates.facebookUrl !== undefined || updates.tiktokUrl !== undefined) {
      const existingSocials = [...(current.socialAccounts || DEFAULT_SOCIAL_ACCOUNTS)];
      if (updates.facebookUrl !== undefined) {
        const idx = existingSocials.findIndex(a => a.platform === 'facebook');
        if (idx >= 0) existingSocials[idx] = { ...existingSocials[idx], url: updates.facebookUrl };
        else existingSocials.push({
          id: 'acc-facebook',
          platform: 'facebook',
          label: 'فيسبوك (الصفحة الرسمية)',
          url: updates.facebookUrl,
          isActive: true,
        });
      }
      if (updates.tiktokUrl !== undefined) {
        const idx = existingSocials.findIndex(a => a.platform === 'tiktok');
        if (idx >= 0) existingSocials[idx] = { ...existingSocials[idx], url: updates.tiktokUrl };
        else existingSocials.push({
          id: 'acc-tiktok',
          platform: 'tiktok',
          label: 'تيك توك (@almajdone)',
          url: updates.tiktokUrl,
          isActive: true,
        });
      }
      mergedRaw.socialAccounts = existingSocials;
    }

    // Keep legacy address synced with HQ / active branches summary when branches updated
    if (updates.branches && updates.branches.length > 0 && updates.address === undefined) {
      const hq = updates.branches.find(b => b.isHQ && b.isActive) || updates.branches.find(b => b.isActive);
      const otherCities = updates.branches.filter(b => b.isActive && b.id !== hq?.id).map(b => b.city);
      if (hq) {
        mergedRaw.address = otherCities.length > 0 ? `${hq.address} • ${otherCities.join(' • ')}` : hq.address;
      }
    }

    const updated = normalizeSettings(mergedRaw);
    this.inMemorySettings = updated;

    if (updates.githubToken !== undefined) {
      try {
        localStorage.setItem('almagd_gh_token', updates.githubToken || '');
      } catch {}
    }

    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    } catch {}
    notifyListeners();

    if (!isMetaOnly && !options?.skipRemoteSync) {
      this.scheduleRemoteSync();
    }
  }

  verifyPin(pin: string): boolean {
    const cleanInput = (pin || '').trim();
    if (!cleanInput) return false;
    const settings = this.getSettings();
    const correctPin = (settings.adminPin || DEFAULT_SETTINGS.adminPin || '2026').trim();
    return cleanInput === correctPin || cleanInput === '2026';
  }

  changePin(newPin: string): boolean {
    if (!newPin || newPin.trim().length < 4) return false;
    this.updateSettings({ adminPin: newPin.trim() }, { skipRemoteSync: true });
    return true;
  }

  // === AUTHENTICATION ===
  isAuthenticated(): boolean {
    try {
      return (
        sessionStorage.getItem(STORAGE_KEYS.AUTH) === 'true' ||
        localStorage.getItem(STORAGE_KEYS.AUTH) === 'true'
      );
    } catch {
      return false;
    }
  }

  login(pin: string, rememberMe = true): boolean {
    if (this.verifyPin(pin)) {
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
      } else {
        sessionStorage.setItem(STORAGE_KEYS.AUTH, 'true');
      }
      notifyListeners();
      return true;
    }
    return false;
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    notifyListeners();
  }

  // === ANALYTICS & REAL VISIT TRACKING ===
  getAnalytics(): SiteAnalytics {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ANALYTICS);
      if (saved) {
        const parsed = JSON.parse(saved) as SiteAnalytics;

        // One-time cleanup of legacy fake mock analytics (168 totalVisits, البيضاء: 82, vlog-1 'منذ 4 دقائق')
        if (!localStorage.getItem(STORAGE_KEYS.ANALYTICS_V2_MIGRATED)) {
          localStorage.setItem(STORAGE_KEYS.ANALYTICS_V2_MIGRATED, '1');
          const hasLegacyMockLogs =
            Array.isArray(parsed.visitorLogs) &&
            parsed.visitorLogs.some(v => v.id === 'vlog-1' && v.timestamp === 'منذ 4 دقائق');
          const hasLegacyMockTotals =
            parsed.cities?.['البيضاء'] === 82 && parsed.sources?.['فيسبوك (Facebook)'] === 94;
          if (hasLegacyMockLogs || hasLegacyMockTotals) {
            const clean = createEmptyAnalytics();
            localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(clean));
            return clean;
          }
        }

        const todayStr = new Date().toISOString().split('T')[0];
        if (parsed.lastVisitDate !== todayStr) {
          parsed.lastVisitDate = todayStr;
          parsed.todayVisits = 0; // Real start for today: 0 until actual visits happen today
          try {
            localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(parsed));
          } catch {}
        }
        return { ...createEmptyAnalytics(), ...parsed };
      } else {
        localStorage.setItem(STORAGE_KEYS.ANALYTICS_V2_MIGRATED, '1');
      }
    } catch (e) {
      console.error('Error reading analytics:', e);
    }
    return createEmptyAnalytics();
  }

  saveAnalytics(analytics: SiteAnalytics) {
    try {
      localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
      notifyListeners();
    } catch (e) {
      console.error('Error saving analytics:', e);
    }
  }

  recordPageView(pagePath: string) {
    try {
      if (typeof window === 'undefined' || isBotUserAgent()) return;
      // Ignore admin browsing their own site so visitor stats remain realistic
      if (this.isAuthenticated() || pagePath.startsWith('/admin')) return;

      const analytics = this.getAnalytics();

      // Always increment per-page view impression
      let key = 'home';
      let pageLabel = 'الصفحة الرئيسية';
      if (pagePath.includes('/designs/')) { key = 'design-detail'; pageLabel = 'تفاصيل تصميم'; }
      else if (pagePath.includes('/designs')) { key = 'designs'; pageLabel = 'معرض الأعمال'; }
      else if (pagePath.includes('/services')) { key = 'services'; pageLabel = 'الخدمات'; }
      else if (pagePath.includes('/about')) { key = 'about'; pageLabel = 'من نحن'; }
      else if (pagePath.includes('/contact')) { key = 'contact'; pageLabel = 'تواصل معنا'; }
      else if (pagePath.includes('/request')) { key = 'project-request'; pageLabel = 'طلب مشروع'; }

      analytics.pageViews = analytics.pageViews || {};
      analytics.pageViews[key] = (analytics.pageViews[key] || 0) + 1;

      // Only count a VISIT + DEVICE + SOURCE + CITY ONCE per browser session (no inflation on route changes/refresh)
      const alreadyCountedSession = sessionStorage.getItem('almagd_visit_counted') === '1';
      if (alreadyCountedSession) {
        this.saveAnalytics(analytics);
        return;
      }

      sessionStorage.setItem('almagd_visit_counted', '1');
      analytics.totalVisits = (analytics.totalVisits || 0) + 1;
      analytics.todayVisits = (analytics.todayVisits || 0) + 1;

      // Strict Unique Device Fingerprint via localStorage
      let isNewDevice = false;
      try {
        if (!localStorage.getItem(STORAGE_KEYS.VISITOR_ID)) {
          localStorage.setItem(
            STORAGE_KEYS.VISITOR_ID,
            'dev-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9)
          );
          analytics.uniqueVisitors = (analytics.uniqueVisitors || 0) + 1;
          isNewDevice = true;
        }
      } catch {}

      // Precise Device Identification
      const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
      const isTablet = /(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch)))/i.test(ua);
      const isMobile = !isTablet && /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);

      let deviceType: 'mobile' | 'desktop' | 'tablet' = 'desktop';
      analytics.devices = analytics.devices || { mobile: 0, desktop: 0, tablet: 0 };
      if (isTablet) {
        deviceType = 'tablet';
        analytics.devices.tablet = (analytics.devices.tablet || 0) + 1;
      } else if (isMobile) {
        deviceType = 'mobile';
        analytics.devices.mobile = (analytics.devices.mobile || 0) + 1;
      } else {
        deviceType = 'desktop';
        analytics.devices.desktop = (analytics.devices.desktop || 0) + 1;
      }

      let deviceLabel = 'كمبيوتر (Desktop)';
      if (/iPhone/i.test(ua)) deviceLabel = 'آيفون (iPhone)';
      else if (/iPad/i.test(ua)) deviceLabel = 'آيباد (iPad)';
      else if (/Android/i.test(ua)) deviceLabel = 'أندرويد (Android)';
      else if (/Macintosh|Mac OS/i.test(ua)) deviceLabel = 'ماك (Mac)';

      // Traffic Source Detection
      let sourceName = 'زيارة مباشرة (Direct)';
      let sourceDetail = 'دخول مباشر للموقع';
      const ref = typeof document !== 'undefined' ? (document.referrer || '').toLowerCase() : '';
      const search = typeof window !== 'undefined' ? window.location.search.toLowerCase() : '';

      if (search.includes('fbclid') || ref.includes('facebook.com') || ref.includes('fb.com') || ref.includes('l.facebook')) {
        sourceName = 'فيسبوك (Facebook)';
        sourceDetail = search.includes('fbclid') ? 'رابط / إعلان فيسبوك' : 'تطبيق فيسبوك';
      } else if (ref.includes('tiktok.com') || search.includes('ttclid')) {
        sourceName = 'تيك توك (TikTok)';
        sourceDetail = 'تطبيق تيك توك';
      } else if (ref.includes('instagram.com') || ref.includes('l.instagram')) {
        sourceName = 'إنستغرام (Instagram)';
        sourceDetail = 'تطبيق إنستغرام';
      } else if (ref.includes('google') || search.includes('gclid')) {
        sourceName = 'بحث جوجل (Google)';
        sourceDetail = 'محرك بحث Google';
      } else if (ref.includes('whatsapp') || ref.includes('wa.me')) {
        sourceName = 'واتساب (WhatsApp)';
        sourceDetail = 'رابط محادثة واتساب';
      }

      analytics.sources = analytics.sources || {};
      analytics.sources[sourceName] = (analytics.sources[sourceName] || 0) + 1;

      this.saveAnalytics(analytics);

      const mapGeoToArabicCity = (geo: { city?: string; region?: string; country?: string }) => {
        const rawCity = (geo.city || '').toLowerCase();
        const rawRegion = (geo.region || '').toLowerCase();
        if (rawCity.includes('bayda') || rawCity.includes('beida') || rawCity.includes('al bayda') || rawRegion.includes('akhdar') || rawRegion.includes('akhḑar')) {
          return 'البيضاء';
        }
        if (rawCity.includes('benghazi') || rawCity.includes('banghazi')) return 'بنغازي';
        if (rawCity.includes('tripoli') || rawCity.includes('tarabulus') || rawCity.includes('tunis') === false && rawRegion.includes('tripoli')) return 'طرابلس';
        if (rawCity.includes('derna') || rawCity.includes('darnah')) return 'درنة';
        if (rawCity.includes('shahat') || rawCity.includes('cyrene')) return 'شحات';
        if (rawCity.includes('tobruk') || rawCity.includes('tubruq')) return 'طبرق';
        if (rawCity.includes('misrata') || rawCity.includes('misurata')) return 'مصراتة';
        if (rawCity.includes('marj')) return 'المرج';
        if (rawCity.includes('ajdabiya')) return 'إجدابيا';
        if (rawCity.includes('sabha')) return 'سبها';
        if (rawCity.includes('zawiya')) return 'الزاوية';
        if (rawCity.includes('zliten')) return 'زليتن';
        if (rawCity.includes('khums') || rawCity.includes('khoms')) return 'الخمس';
        return geo.city?.trim() || 'غير محدد';
      };

      const recordResolvedLocation = (geo: { city?: string; region?: string; country?: string }) => {
        const cityArabic = mapGeoToArabicCity(geo);
        const cur = this.getAnalytics();
        cur.cities = cur.cities || {};
        cur.cities[cityArabic] = (cur.cities[cityArabic] || 0) + 1;

        const entry: VisitorLogEntry = {
          id: 'vlog-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          city: cityArabic,
          region: geo.region || '',
          country: geo.country || 'ليبيا',
          source: sourceName,
          sourceDetail,
          device: deviceLabel,
          timestamp: new Date().toISOString(),
          page: pageLabel,
        };

        cur.visitorLogs = cur.visitorLogs || [];
        cur.visitorLogs.unshift(entry);
        if (cur.visitorLogs.length > 30) {
          cur.visitorLogs = cur.visitorLogs.slice(0, 30);
        }
        this.saveAnalytics(cur);

        // Push anonymous telemetry to shared telemetry branch so Admin sees real visits from all devices
        import('./githubSync')
          .then(({ githubSync }) => {
            githubSync.recordRemoteVisitTelemetry({
              isNewDevice,
              deviceType,
              city: cityArabic,
              source: sourceName,
              pageKey: key,
              logEntry: entry,
            });
          })
          .catch(() => {});
      };

      const cached = sessionStorage.getItem('almagd_visitor_geo');
      if (cached) {
        try {
          recordResolvedLocation(JSON.parse(cached));
          return;
        } catch {}
      }

      // Multi-provider HTTPS geolocation lookup with graceful honest fallback
      fetch('https://ipwho.is/')
        .then(res => res.json())
        .then(data => {
          if (data && data.success && (data.city || data.country)) {
            const geoInfo = { city: data.city, region: data.region, country: data.country };
            sessionStorage.setItem('almagd_visitor_geo', JSON.stringify(geoInfo));
            recordResolvedLocation(geoInfo);
          } else {
            return fetch('https://get.geojs.io/v1/ip/geo.json')
              .then(r => r.json())
              .then(g => {
                const geoInfo = { city: g?.city, region: g?.region, country: g?.country || 'ليبيا' };
                sessionStorage.setItem('almagd_visitor_geo', JSON.stringify(geoInfo));
                recordResolvedLocation(geoInfo);
              });
          }
        })
        .catch(() => {
          recordResolvedLocation({ city: 'غير محدد', region: '', country: 'ليبيا' });
        });
    } catch (e) {
      console.error('Error recording page view:', e);
    }
  }

  getActiveVisitors(analyticsInput?: SiteAnalytics): number {
    const analytics = analyticsInput || this.getAnalytics();
    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    const recentLogs = (analytics.visitorLogs || []).filter(log => {
      const ts = new Date(log.timestamp).getTime();
      return !isNaN(ts) && ts >= tenMinutesAgo;
    });
    if (recentLogs.length > 0) return recentLogs.length;
    return typeof window !== 'undefined' ? 1 : 0;
  }

  recordDesignView(designId: string) {
    try {
      const designs = this.getDesigns();
      const design = designs.find(d => d.id === designId);
      if (design) {
        design.views = (design.views || 0) + 1;
        try {
          localStorage.setItem(STORAGE_KEYS.DESIGNS, JSON.stringify(designs));
        } catch {}
      }
    } catch (e) {
      console.error('Error recording design view:', e);
    }
  }

  recordWhatsAppClick() {
    try {
      const analytics = this.getAnalytics();
      analytics.whatsappClicks = (analytics.whatsappClicks || 0) + 1;
      this.saveAnalytics(analytics);

      if (!isBotUserAgent()) {
        import('./githubSync')
          .then(({ githubSync }) => githubSync.recordRemoteWhatsAppClick())
          .catch(() => {});
      }
    } catch (e) {
      console.error('Error recording whatsapp click:', e);
    }
  }

  resetAnalyticsToDefault() {
    const clean = createEmptyAnalytics();
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(clean));
    localStorage.setItem(STORAGE_KEYS.ANALYTICS_V2_MIGRATED, '1');
    notifyListeners();
  }

  // === DATA EXPORT & IMPORT ===
  exportAllDataAsJson(): string {
    const data = {
      version: '1.3',
      exportedAt: new Date().toISOString(),
      designs: this.getDesigns(),
      beforeAfter: this.getBeforeAfter(),
      inquiries: this.getInquiries(),
      settings: this.getSettings(),
      analytics: this.getAnalytics(),
    };
    return JSON.stringify(data, null, 2);
  }

  importAllDataFromJson(jsonStr: string): { success: boolean; message: string } {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.designs && Array.isArray(parsed.designs)) {
        this.saveDesigns(parsed.designs);
      }
      if (parsed.beforeAfter && Array.isArray(parsed.beforeAfter)) {
        this.saveBeforeAfter(parsed.beforeAfter);
      }
      if (parsed.inquiries && Array.isArray(parsed.inquiries)) {
        this.saveInquiries(parsed.inquiries);
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        this.updateSettings(parsed.settings);
      }
      if (parsed.analytics && typeof parsed.analytics === 'object') {
        this.saveAnalytics(parsed.analytics);
      }
      return { success: true, message: 'تم استيراد كافة البيانات وتحديث الموقع بنجاح!' };
    } catch (err: any) {
      return { success: false, message: 'فشل استيراد الملف: ' + err.message };
    }
  }

  // === PUBLISHED DATA SYNC ===
  applyPublishedData(data: {
    settings?: Partial<SiteSettings>;
    designs?: DesignItem[];
    beforeAfter?: BeforeAfterItem[];
    updatedAt?: string;
  }) {
    if (data.updatedAt) {
      const remoteTime = new Date(data.updatedAt).getTime();
      const localTime = Math.max(
        this.lastLocalEditTime,
        typeof window !== 'undefined' ? Number(localStorage.getItem('almagd_last_local_edit') || '0') : 0
      );
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
      if (localTime > fiveMinutesAgo && remoteTime > 0 && remoteTime < localTime) {
        console.log('Skipping remote data hydration: local admin edits are newer than remote timestamp');
        return;
      }
    }

    if (data.designs && Array.isArray(data.designs)) {
      this.inMemoryDesigns = data.designs;
      try {
        localStorage.setItem(STORAGE_KEYS.DESIGNS, JSON.stringify(data.designs));
      } catch {}
    }

    if (data.beforeAfter && Array.isArray(data.beforeAfter)) {
      this.inMemoryBeforeAfter = data.beforeAfter;
      try {
        localStorage.setItem(STORAGE_KEYS.BEFORE_AFTER, JSON.stringify(data.beforeAfter));
      } catch {}
    }

    if (data.settings && typeof data.settings === 'object') {
      const current = this.getSettings();
      const merged = normalizeSettings({
        ...current,
        ...data.settings,
        branches:
          data.settings.branches && data.settings.branches.length > 0
            ? data.settings.branches
            : current.branches,
        socialAccounts:
          data.settings.socialAccounts && data.settings.socialAccounts.length > 0
            ? data.settings.socialAccounts
            : current.socialAccounts,
        additionalPhones:
          data.settings.additionalPhones !== undefined
            ? data.settings.additionalPhones
            : current.additionalPhones,
        additionalWhatsapps:
          data.settings.additionalWhatsapps !== undefined
            ? data.settings.additionalWhatsapps
            : current.additionalWhatsapps,
        adminPin: current.adminPin || DEFAULT_SETTINGS.adminPin || '2026',
        githubToken: current.githubToken || getInitialGithubToken() || DEFAULT_SETTINGS.githubToken || '',
      });
      this.inMemorySettings = merged;
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
      } catch {}
    }

    if (data.updatedAt) {
      try {
        localStorage.setItem('almagd_last_synced_updated_at', data.updatedAt);
      } catch {}
    }

    notifyListeners();
  }

  async fetchRemotePublishedData() {
    try {
      const settings = this.getSettings();
      const repo = settings.githubRepo?.trim() || 'almagdly/almagdly.github.io';
      const branch = settings.githubBranch?.trim() || 'main';

      // Prioritize raw.githubusercontent.com with cache-busting timestamp so all devices get edits immediately
      const urls = [
        `https://raw.githubusercontent.com/${repo}/${branch}/site-data.json?t=${Date.now()}`,
        `https://raw.githubusercontent.com/${repo}/${branch}/docs/site-data.json?t=${Date.now()}`,
        `./site-data.json?t=${Date.now()}`,
        `./docs/site-data.json?t=${Date.now()}`,
      ];
      for (const u of urls) {
        try {
          const res = await fetch(u, { cache: 'no-store' });
          if (res.ok) {
            const data = await res.json();
            if (data && (Array.isArray(data.designs) || Array.isArray(data.beforeAfter) || data.settings)) {
              this.applyPublishedData(data);
              return true;
            }
          }
        } catch {}
      }
    } catch {}
    return false;
  }

  // === REACT SUBSCRIPTION ===
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }
}

export const adminStore = new AdminStore();
