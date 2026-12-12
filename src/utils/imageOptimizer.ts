/**
 * Image Optimization & Compression Utility
 * Resizes large camera photos to crisp, web-optimized JPEG formats
 * reducing 5MB-15MB phone photos down to ~45KB-110KB for instant storage and fast loading.
 */

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  maxSizeKb?: number;
}

export interface CompressResult {
  dataUrl: string;
  sizeKb: number;
  width: number;
  height: number;
  fileName?: string;
}

export function isDataUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return url.startsWith('data:image/');
}

/**
 * Calculates approximate size in Kilobytes of a base64 Data URL
 */
export function getDataUrlSizeKb(dataUrl: string): number {
  if (!dataUrl) return 0;
  const base64Str = dataUrl.split(',')[1] || '';
  const bytes = (base64Str.length * 3) / 4;
  return Math.round((bytes / 1024) * 10) / 10;
}

/**
 * Compresses an image File or Blob to a lightweight Data URL.
 */
export async function compressImageFile(
  file: File | Blob,
  options: CompressOptions = {}
): Promise<CompressResult> {
  const {
    maxWidth = 1280,
    maxHeight = 1000,
    quality = 0.78,
    maxSizeKb = 150,
  } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context not available');
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        let outputQuality = quality;
        let dataUrl = canvas.toDataURL('image/jpeg', outputQuality);
        let sizeKb = getDataUrlSizeKb(dataUrl);

        if (sizeKb > maxSizeKb) {
          outputQuality = Math.max(0.62, quality - 0.16);
          dataUrl = canvas.toDataURL('image/jpeg', outputQuality);
          sizeKb = getDataUrlSizeKb(dataUrl);
        }

        resolve({
          dataUrl,
          sizeKb,
          width,
          height,
          fileName: (file as File).name || 'image.jpg',
        });
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = err => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('فشل تحميل الصورة ومعالجتها: ' + (err ? String(err) : '')));
    };

    img.src = objectUrl;
  });
}

/**
 * Uploads a base64 image data URL directly to GitHub repository under public/uploads/{fileName}
 * Returns the instant CDN raw URL (`https://raw.githubusercontent.com/...`) so all devices see it immediately!
 */
export async function uploadImageToGitHub(
  dataUrl: string,
  fileName: string,
  githubToken: string,
  repo: string = 'almagdly/almagdly.github.io',
  branch: string = 'main'
): Promise<string | null> {
  if (!isDataUrl(dataUrl) || !githubToken) {
    return null;
  }

  try {
    const base64Content = dataUrl.split(',')[1];
    if (!base64Content) return null;

    const cleanFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '-');
    const filePath = `public/uploads/${cleanFileName}`;

    let sha: string | undefined;
    try {
      const checkRes = await fetch(
        `https://api.github.com/repos/${repo}/contents/${filePath}?ref=${branch}`,
        {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );
      if (checkRes.ok) {
        const data = await checkRes.json();
        sha = data.sha;
      }
    } catch {}

    const putRes = await fetch(
      `https://api.github.com/repos/${repo}/contents/${filePath}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${githubToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/vnd.github.v3+json',
        },
        body: JSON.stringify({
          message: `upload image: ${filePath}`,
          content: base64Content,
          branch,
          ...(sha ? { sha } : {}),
        }),
      }
    );

    if (putRes.ok) {
      return `https://raw.githubusercontent.com/${repo}/${branch}/public/uploads/${cleanFileName}`;
    }
  } catch (err) {
    console.error('Error uploading image to GitHub:', err);
  }

  return null;
}
