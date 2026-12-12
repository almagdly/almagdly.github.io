import { adminStore } from './adminStore';
import { DesignItem, BeforeAfterItem } from '../types';
import { SiteAnalytics, SiteSettings, VisitorLogEntry } from '../types/admin';
import { isDataUrl } from '../utils/imageOptimizer';

export interface PublishedSiteData {
  version: string;
  updatedAt: string;
  settings: SiteSettings;
  designs: DesignItem[];
  beforeAfter: BeforeAfterItem[];
}

interface TreeEntry {
  path: string;
  mode: '100644';
  type: 'blob';
  sha: string;
}

const TELEMETRY_BRANCH = 'telemetry';
const TELEMETRY_FILE = 'stats.json';

// Robust UTF-8 to Base64 for Arabic and international characters
function toBase64Unicode(str: string): string {
  return btoa(
    encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
      String.fromCharCode(parseInt(p1, 16))
    )
  );
}

// Robust Base64 to UTF-8 for decoding GitHub Contents API responses
function fromBase64Unicode(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  return decodeURIComponent(
    Array.prototype.map
      .call(atob(clean), (c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
}

class GitHubSyncService {
  private isSyncing = false;
  private pendingResync = false;
  private telemetryChain: Promise<void> = Promise.resolve();

  public isCurrentlySyncing(): boolean {
    return this.isSyncing;
  }

  public async testConnection(): Promise<{ success: boolean; message: string; repo?: string }> {
    const settings = adminStore.getSettings();
    const token = settings.githubToken?.trim();
    const repo = settings.githubRepo?.trim() || 'almagdly/almagdly.github.io';

    if (!token) {
      return { success: false, message: 'يرجى إدخال رمز الوصول الشخصي (GitHub Token).' };
    }

    try {
      const res = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          return { success: false, message: 'رمز الوصول الشخصي (Token) غير صالح أو منتهي الصلاحية.' };
        }
        if (res.status === 404) {
          return { success: false, message: `المستودع ${repo} غير موجود أو لا يملك الحساب صلاحية الوصول إليه.` };
        }
        return { success: false, message: `خطأ من GitHub: ${res.statusText}` };
      }

      const data = await res.json();
      const canPush = Boolean(data.permissions?.push || data.permissions?.admin);
      if (!canPush) {
        return {
          success: false,
          message: 'الحساب لا يملك صلاحية الرفع (Push) لهذا المستودع.',
          repo: data.full_name,
        };
      }

      return {
        success: true,
        message: 'الاتصال بالمستودع ناجح وصلاحية الرفع مؤكدة 100%!',
        repo: data.full_name,
      };
    } catch (e: any) {
      return { success: false, message: `فشل الاتصال: ${e.message || 'خطأ في الشبكة'}` };
    }
  }

  private async createGitBlob(
    repo: string,
    token: string,
    contentBase64: string
  ): Promise<string> {
    const res = await fetch(`https://api.github.com/repos/${repo}/git/blobs`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/vnd.github.v3+json',
      },
      body: JSON.stringify({
        content: contentBase64,
        encoding: 'base64',
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}: فشل رفع الملف إلى المستودع`);
    }
    const data = await res.json();
    return data.sha;
  }

  /**
   * Commit all content & newly uploaded images atomically in ONE commit to GitHub main branch
   */
  public async publishToGitHub(options?: { commitMessage?: string }): Promise<{
    success: boolean;
    message: string;
    commitUrl?: string;
  }> {
    if (this.isSyncing) {
      this.pendingResync = true;
      return { success: true, message: 'جاري مزامنة التعديلات المتتالية...' };
    }

    const settings = adminStore.getSettings();
    const token = settings.githubToken?.trim();
    const repo = settings.githubRepo?.trim() || 'almagdly/almagdly.github.io';
    const branch = settings.githubBranch?.trim() || 'main';

    if (!token) {
      return {
        success: false,
        message: 'لم يتم العثور على رمز الوصول (GitHub Token). يرجى إضافته من تبويب الإعدادات.',
      };
    }

    this.isSyncing = true;
    this.notifySyncStatus({ isSyncing: true, message: 'جاري حفظ ونشر التعديلات للمستودع والموقع...' });

    try {
      const rawSettings = adminStore.getSettings();
      const safeSettings: SiteSettings = {
        ...rawSettings,
        githubToken: '',
      };
      delete (safeSettings as any).adminPin;

      // Deep clone designs and beforeAfter so we can replace data:image URLs cleanly
      const designs: DesignItem[] = JSON.parse(JSON.stringify(adminStore.getDesigns()));
      const beforeAfter: BeforeAfterItem[] = JSON.parse(JSON.stringify(adminStore.getBeforeAfter()));

      const extraTreeEntries: TreeEntry[] = [];
      let imageUploadCount = 0;
      let imagesConvertedLocally = false;

      const stageDataUrlAsFile = async (dataUrl: string, prefix: string): Promise<string> => {
        if (!isDataUrl(dataUrl)) return dataUrl;
        const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (!match) return dataUrl;
        const rawExt = match[1].toLowerCase();
        const ext = rawExt === 'png' ? 'png' : rawExt === 'webp' ? 'webp' : 'jpg';
        const base64Data = match[2];

        imageUploadCount += 1;
        const fileName = `${prefix}-${Date.now()}-${imageUploadCount}.${ext}`;
        const blobSha = await this.createGitBlob(repo, token, base64Data);

        extraTreeEntries.push(
          { path: `public/uploads/${fileName}`, mode: '100644', type: 'blob', sha: blobSha },
          { path: `uploads/${fileName}`, mode: '100644', type: 'blob', sha: blobSha },
          { path: `docs/uploads/${fileName}`, mode: '100644', type: 'blob', sha: blobSha }
        );

        imagesConvertedLocally = true;
        return `https://raw.githubusercontent.com/${repo}/${branch}/public/uploads/${fileName}`;
      };

      // Extract & stage any uploaded Hero image
      if (isDataUrl(safeSettings.heroImage)) {
        safeSettings.heroImage = await stageDataUrlAsFile(safeSettings.heroImage!, 'hero');
      }

      // Extract & stage any uploaded Design images
      for (const d of designs) {
        if (isDataUrl(d.mainImage)) {
          d.mainImage = await stageDataUrlAsFile(d.mainImage, `design-${d.id.replace(/[^a-zA-Z0-9]/g, '')}`);
        }
        if (Array.isArray(d.galleryImages)) {
          for (let i = 0; i < d.galleryImages.length; i++) {
            if (isDataUrl(d.galleryImages[i])) {
              if (d.galleryImages[i] === adminStore.getDesigns().find(x => x.id === d.id)?.mainImage && !isDataUrl(d.mainImage)) {
                d.galleryImages[i] = d.mainImage;
              } else {
                d.galleryImages[i] = await stageDataUrlAsFile(d.galleryImages[i], `design-gal-${i + 1}`);
              }
            }
          }
        }
      }

      // Extract & stage any uploaded Before/After images
      for (const ba of beforeAfter) {
        if (isDataUrl(ba.beforeImage)) {
          ba.beforeImage = await stageDataUrlAsFile(ba.beforeImage, `${ba.id}-before`);
        }
        if (isDataUrl(ba.afterImage)) {
          ba.afterImage = await stageDataUrlAsFile(ba.afterImage, `${ba.id}-after`);
        }
      }

      // Persist clean hosted URLs locally so localStorage never overflows with base64
      if (imagesConvertedLocally) {
        adminStore.updateSettings({ heroImage: safeSettings.heroImage }, { skipRemoteSync: true });
        adminStore.saveDesigns(designs, { silentRemoteSync: true });
        adminStore.saveBeforeAfter(beforeAfter, { silentRemoteSync: true });
      }

      const payload: PublishedSiteData = {
        version: '1.0',
        updatedAt: new Date().toISOString(),
        settings: safeSettings,
        designs,
        beforeAfter,
      };

      const contentString = JSON.stringify(payload, null, 2);
      const dataBlobSha = await this.createGitBlob(repo, token, toBase64Unicode(contentString));

      const treeEntries: TreeEntry[] = [
        ...extraTreeEntries,
        { path: 'site-data.json', mode: '100644', type: 'blob', sha: dataBlobSha },
        { path: 'public/site-data.json', mode: '100644', type: 'blob', sha: dataBlobSha },
        { path: 'docs/site-data.json', mode: '100644', type: 'blob', sha: dataBlobSha },
      ];

      const commitMessage =
        options?.commitMessage ||
        `chore: publish admin updates [${new Date().toLocaleDateString('ar-LY')}]`;

      // Atomic commit via Git Data API with conflict retry
      let commitUrl = '';
      let committed = false;
      for (let attempt = 0; attempt < 3; attempt++) {
        const refRes = await fetch(
          `https://api.github.com/repos/${repo}/git/ref/heads/${branch}?t=${Date.now()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/vnd.github.v3+json',
            },
          }
        );
        if (!refRes.ok) {
          throw new Error(`HTTP ${refRes.status}: تعذر قراءة فرع ${branch}`);
        }
        const refData = await refRes.json();
        const headSha = refData.object.sha;

        const commitRes = await fetch(
          `https://api.github.com/repos/${repo}/git/commits/${headSha}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/vnd.github.v3+json',
            },
          }
        );
        if (!commitRes.ok) {
          throw new Error(`HTTP ${commitRes.status}: تعذر قراءة آخر commit`);
        }
        const commitData = await commitRes.json();
        const baseTreeSha = commitData.tree.sha;

        const createTreeRes = await fetch(`https://api.github.com/repos/${repo}/git/trees`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Accept: 'application/vnd.github.v3+json',
          },
          body: JSON.stringify({
            base_tree: baseTreeSha,
            tree: treeEntries,
          }),
        });
        if (!createTreeRes.ok) {
          throw new Error(`HTTP ${createTreeRes.status}: تعذر إنشاء شجرة التعديلات`);
        }
        const newTree = await createTreeRes.json();

        const newCommitRes = await fetch(`https://api.github.com/repos/${repo}/git/commits`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Accept: 'application/vnd.github.v3+json',
          },
          body: JSON.stringify({
            message: commitMessage,
            tree: newTree.sha,
            parents: [headSha],
          }),
        });
        if (!newCommitRes.ok) {
          throw new Error(`HTTP ${newCommitRes.status}: تعذر إنشاء commit التعديل`);
        }
        const newCommit = await newCommitRes.json();

        const patchRefRes = await fetch(
          `https://api.github.com/repos/${repo}/git/refs/heads/${branch}`,
          {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              Accept: 'application/vnd.github.v3+json',
            },
            body: JSON.stringify({
              sha: newCommit.sha,
              force: false,
            }),
          }
        );

        if (patchRefRes.ok) {
          commitUrl = newCommit.html_url || '';
          committed = true;
          break;
        }
        if (patchRefRes.status !== 422 && patchRefRes.status !== 409) {
          const errData = await patchRefRes.json().catch(() => ({}));
          throw new Error(errData.message || `HTTP ${patchRefRes.status}: تعذر تحديث الفرع`);
        }
      }

      if (!committed) {
        throw new Error('تعارض متكرر أثناء التحديث، يرجى المحاولة مرة أخرى.');
      }

      adminStore.updateSettings(
        { lastSyncTime: new Date().toISOString() },
        { skipRemoteSync: true }
      );

      const successMsg = 'تم نشر جميع التعديلات والصور بنجاح! تظهر الآن على جميع الأجهزة فوراً.';
      this.notifySyncStatus({ isSyncing: false, success: true, message: successMsg });

      return {
        success: true,
        message: successMsg,
        commitUrl,
      };
    } catch (e: any) {
      console.error('Error syncing to GitHub:', e);
      const errorMsg = `تعذر النشر إلى المستودع: ${e.message || 'خطأ غير معروف'}`;
      this.notifySyncStatus({ isSyncing: false, success: false, message: errorMsg });
      return {
        success: false,
        message: errorMsg,
      };
    } finally {
      this.isSyncing = false;
      if (this.pendingResync) {
        this.pendingResync = false;
        setTimeout(() => {
          this.publishToGitHub({
            commitMessage: `chore: sync queued admin edits [${new Date().toLocaleString('ar-LY')}]`,
          });
        }, 300);
      }
    }
  }

  /**
   * Pull the latest published site-data.json directly from GitHub raw CDN (never stale local CDN)
   */
  public async pullFromRemote(): Promise<{ success: boolean; message: string }> {
    const settings = adminStore.getSettings();
    const repo = settings.githubRepo?.trim() || 'almagdly/almagdly.github.io';
    const branch = settings.githubBranch?.trim() || 'main';

    const urls = [
      `https://raw.githubusercontent.com/${repo}/${branch}/site-data.json?t=${Date.now()}`,
      `https://raw.githubusercontent.com/${repo}/${branch}/docs/site-data.json?t=${Date.now()}`,
      `./site-data.json?t=${Date.now()}`,
    ];

    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const data: PublishedSiteData = await res.json();
          if (data && (Array.isArray(data.designs) || data.settings)) {
            adminStore.applyPublishedData(data);
            return {
              success: true,
              message: `تم سحب وتطبيق أحدث البيانات من المستودع بنجاح (تاريخ التحديث: ${new Date(
                data.updatedAt
              ).toLocaleTimeString('ar-LY')}).`,
            };
          }
        }
      } catch {
        // try next
      }
    }

    return {
      success: false,
      message: 'لم يتم العثور على ملف بيانات منشور في المستودع حتى الآن.',
    };
  }

  // === CROSS-DEVICE ANONYMOUS TELEMETRY (NO PII) ===

  private async readRemoteTelemetryFile(repo: string, token: string): Promise<{
    stats: SiteAnalytics | null;
    sha?: string;
  }> {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${repo}/contents/${TELEMETRY_FILE}?ref=${TELEMETRY_BRANCH}&t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );
      if (res.ok) {
        const fileData = await res.json();
        if (fileData.content) {
          const parsed = JSON.parse(fromBase64Unicode(fileData.content));
          return { stats: parsed as SiteAnalytics, sha: fileData.sha };
        }
      }
    } catch {}
    return { stats: null };
  }

  private mutateRemoteTelemetry(mutator: (current: SiteAnalytics) => SiteAnalytics): Promise<void> {
    const run = async () => {
      const settings = adminStore.getSettings();
      const token = settings.githubToken?.trim();
      const repo = settings.githubRepo?.trim() || 'almagdly/almagdly.github.io';
      if (!token) return;

      try {
        for (let attempt = 0; attempt < 3; attempt++) {
          const { stats, sha } = await this.readRemoteTelemetryFile(repo, token);
          const todayStr = new Date().toISOString().split('T')[0];

          const base: SiteAnalytics = stats
            ? {
                totalVisits: stats.totalVisits || 0,
                todayVisits: stats.lastVisitDate === todayStr ? stats.todayVisits || 0 : 0,
                lastVisitDate: todayStr,
                uniqueVisitors: stats.uniqueVisitors || 0,
                whatsappClicks: stats.whatsappClicks || 0,
                pageViews: stats.pageViews || {},
                devices: stats.devices || { mobile: 0, desktop: 0, tablet: 0 },
                cities: stats.cities || {},
                sources: stats.sources || {},
                visitorLogs: Array.isArray(stats.visitorLogs) ? stats.visitorLogs : [],
              }
            : {
                totalVisits: 0,
                todayVisits: 0,
                lastVisitDate: todayStr,
                uniqueVisitors: 0,
                whatsappClicks: 0,
                pageViews: {},
                devices: { mobile: 0, desktop: 0, tablet: 0 },
                cities: {},
                sources: {},
                visitorLogs: [],
              };

          const updated = mutator(base);
          const putRes = await fetch(
            `https://api.github.com/repos/${repo}/contents/${TELEMETRY_FILE}`,
            {
              method: 'PUT',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                Accept: 'application/vnd.github.v3+json',
              },
              body: JSON.stringify({
                message: `telemetry: update stats [${todayStr}]`,
                content: toBase64Unicode(JSON.stringify(updated, null, 2)),
                branch: TELEMETRY_BRANCH,
                ...(sha ? { sha } : {}),
              }),
            }
          );

          if (putRes.ok) {
            break;
          }
          if (putRes.status !== 409 && putRes.status !== 422) {
            break;
          }
        }
      } catch {
        // Non-critical telemetry failure should never break UX
      }
    };

    this.telemetryChain = this.telemetryChain.then(run, run);
    return this.telemetryChain;
  }

  public async recordRemoteVisitTelemetry(visit: {
    isNewDevice: boolean;
    deviceType: 'mobile' | 'desktop' | 'tablet';
    city: string;
    source: string;
    pageKey: string;
    logEntry: VisitorLogEntry;
  }): Promise<void> {
    await this.mutateRemoteTelemetry(cur => {
      cur.totalVisits = (cur.totalVisits || 0) + 1;
      cur.todayVisits = (cur.todayVisits || 0) + 1;
      if (visit.isNewDevice) {
        cur.uniqueVisitors = (cur.uniqueVisitors || 0) + 1;
      }
      cur.pageViews[visit.pageKey] = (cur.pageViews[visit.pageKey] || 0) + 1;
      cur.devices = cur.devices || { mobile: 0, desktop: 0, tablet: 0 };
      cur.devices[visit.deviceType] = (cur.devices[visit.deviceType] || 0) + 1;
      cur.cities = cur.cities || {};
      cur.cities[visit.city] = (cur.cities[visit.city] || 0) + 1;
      cur.sources = cur.sources || {};
      cur.sources[visit.source] = (cur.sources[visit.source] || 0) + 1;
      cur.visitorLogs = cur.visitorLogs || [];
      cur.visitorLogs.unshift(visit.logEntry);
      if (cur.visitorLogs.length > 40) {
        cur.visitorLogs = cur.visitorLogs.slice(0, 40);
      }
      return cur;
    });
  }

  public async recordRemoteWhatsAppClick(): Promise<void> {
    await this.mutateRemoteTelemetry(cur => {
      cur.whatsappClicks = (cur.whatsappClicks || 0) + 1;
      return cur;
    });
  }

  public async fetchRemoteTelemetry(): Promise<boolean> {
    const settings = adminStore.getSettings();
    const token = settings.githubToken?.trim();
    const repo = settings.githubRepo?.trim() || 'almagdly/almagdly.github.io';

    let remote: SiteAnalytics | null = null;
    if (token) {
      const res = await this.readRemoteTelemetryFile(repo, token);
      remote = res.stats;
    }
    if (!remote) {
      try {
        const res = await fetch(
          `https://raw.githubusercontent.com/${repo}/${TELEMETRY_BRANCH}/${TELEMETRY_FILE}?t=${Date.now()}`,
          { cache: 'no-store' }
        );
        if (res.ok) remote = await res.json();
      } catch {}
    }

    if (!remote) return false;

    const current = adminStore.getAnalytics();
    const todayStr = new Date().toISOString().split('T')[0];

    const merged: SiteAnalytics = {
      ...current,
      totalVisits: Math.max(current.totalVisits || 0, remote.totalVisits || 0),
      todayVisits:
        remote.lastVisitDate === todayStr
          ? Math.max(current.todayVisits || 0, remote.todayVisits || 0)
          : current.todayVisits || 0,
      lastVisitDate: todayStr,
      uniqueVisitors: Math.max(current.uniqueVisitors || 0, remote.uniqueVisitors || 0),
      whatsappClicks: Math.max(current.whatsappClicks || 0, remote.whatsappClicks || 0),
      pageViews: { ...current.pageViews },
      devices: {
        mobile: Math.max(current.devices?.mobile || 0, remote.devices?.mobile || 0),
        desktop: Math.max(current.devices?.desktop || 0, remote.devices?.desktop || 0),
        tablet: Math.max(current.devices?.tablet || 0, remote.devices?.tablet || 0),
      },
      cities: { ...current.cities },
      sources: { ...current.sources },
      visitorLogs: current.visitorLogs || [],
    };

    for (const [k, v] of Object.entries(remote.pageViews || {})) {
      merged.pageViews[k] = Math.max(merged.pageViews[k] || 0, v);
    }
    for (const [k, v] of Object.entries(remote.cities || {})) {
      merged.cities![k] = Math.max(merged.cities![k] || 0, v);
    }
    for (const [k, v] of Object.entries(remote.sources || {})) {
      merged.sources![k] = Math.max(merged.sources![k] || 0, v);
    }

    const logMap = new Map<string, VisitorLogEntry>();
    for (const item of [...(remote.visitorLogs || []), ...(current.visitorLogs || [])]) {
      if (item?.id && !logMap.has(item.id)) {
        logMap.set(item.id, item);
      }
    }
    merged.visitorLogs = Array.from(logMap.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 40);

    adminStore.saveAnalytics(merged);
    return true;
  }

  /**
   * Fetch official GitHub Repository Traffic (repo metadata) + Shared Site Telemetry
   */
  public async fetchTrafficData(): Promise<{
    success: boolean;
    data?: any;
    message: string;
  }> {
    const settings = adminStore.getSettings();
    const token = settings.githubToken?.trim();
    const repo = settings.githubRepo?.trim() || 'almagdly/almagdly.github.io';

    const telemetryOk = await this.fetchRemoteTelemetry();

    if (!token) {
      return {
        success: telemetryOk,
        message: telemetryOk
          ? 'تم تحديث إحصائيات الزيارات الحقيقية بنجاح.'
          : 'رمز الوصول الشخصي غير متوفر.',
      };
    }

    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/traffic/views`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (!res.ok) {
        return {
          success: telemetryOk,
          message: telemetryOk
            ? 'تم تحديث إحصائيات الزيارات الحية بنجاح.'
            : `تعذر جلب بيانات السيرفر (${res.statusText})`,
        };
      }

      const data = await res.json();
      const analytics = adminStore.getAnalytics();

      // Store GitHub repo views separately without overwriting real website visitor stats
      analytics.githubViewsCount = data.count || 0;
      analytics.githubUniquesCount = data.uniques || 0;
      analytics.githubViewsHistory = data.views || [];
      analytics.lastTrafficFetch = new Date().toISOString();

      adminStore.saveAnalytics(analytics);

      return {
        success: true,
        data,
        message: `تم تحديث إحصائيات الزيارات الحقيقية بنجاح (${analytics.totalVisits} زيارة، ${analytics.whatsappClicks} نقرة واتساب).`,
      };
    } catch (e: any) {
      return {
        success: telemetryOk,
        message: telemetryOk ? 'تم تحديث إحصائيات الزيارات الحية.' : `فشل الاتصال: ${e.message || 'خطأ غير معروف'}`,
      };
    }
  }

  // === SYNC STATUS LISTENERS ===
  private syncListeners = new Set<(status: { isSyncing: boolean; message?: string; success?: boolean }) => void>();

  public subscribeSyncStatus(fn: (status: { isSyncing: boolean; message?: string; success?: boolean }) => void) {
    this.syncListeners.add(fn);
    return () => {
      this.syncListeners.delete(fn);
    };
  }

  public notifySyncStatus(status: { isSyncing: boolean; message?: string; success?: boolean }) {
    this.syncListeners.forEach(fn => {
      try {
        fn(status);
      } catch {}
    });
  }
}

export const githubSync = new GitHubSyncService();
