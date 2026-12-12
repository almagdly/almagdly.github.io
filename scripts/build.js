import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();

console.log('1. Restoring index.html from index.dev.html...');
fs.copyFileSync(path.join(rootDir, 'index.dev.html'), path.join(rootDir, 'index.html'));

console.log('1.5. Syncing root site-data.json and uploads/ to public/ before Vite build...');
const rootSiteData = path.join(rootDir, 'site-data.json');
const publicSiteData = path.join(rootDir, 'public', 'site-data.json');
if (fs.existsSync(rootSiteData)) {
  fs.copyFileSync(rootSiteData, publicSiteData);
}
const rootUploadsDir = path.join(rootDir, 'uploads');
const publicUploadsDir = path.join(rootDir, 'public', 'uploads');
if (fs.existsSync(rootUploadsDir)) {
  fs.cpSync(rootUploadsDir, publicUploadsDir, { recursive: true, force: true });
}

console.log('2. Running TypeScript check and Vite build from source...');
execSync('npx tsc -b && npx vite build', { stdio: 'inherit' });

console.log('3. Generating dist/404.html for SPA routing...');
fs.copyFileSync(path.join(rootDir, 'dist', 'index.html'), path.join(rootDir, 'dist', '404.html'));

console.log('4. Syncing docs/ folder for GitHub Pages...');
const docsDir = path.join(rootDir, 'docs');
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}
fs.cpSync(path.join(rootDir, 'dist'), docsDir, { recursive: true, force: true });

console.log('5. Syncing root index.html, 404.html, and assets/ for root-serving...');
fs.copyFileSync(path.join(rootDir, 'dist', 'index.html'), path.join(rootDir, 'index.html'));
fs.copyFileSync(path.join(rootDir, 'dist', '404.html'), path.join(rootDir, '404.html'));

const assetsDist = path.join(rootDir, 'dist', 'assets');
const assetsRoot = path.join(rootDir, 'assets');
if (fs.existsSync(assetsDist)) {
  fs.cpSync(assetsDist, assetsRoot, { recursive: true });
}

const projectsDist = path.join(rootDir, 'dist', 'projects');
const projectsRoot = path.join(rootDir, 'projects');
if (fs.existsSync(projectsDist)) {
  fs.cpSync(projectsDist, projectsRoot, { recursive: true });
}

const brandDist = path.join(rootDir, 'dist', 'brand');
const brandRoot = path.join(rootDir, 'brand');
if (fs.existsSync(brandDist)) {
  fs.cpSync(brandDist, brandRoot, { recursive: true });
}

const uploadsDist = path.join(rootDir, 'dist', 'uploads');
const uploadsRoot = path.join(rootDir, 'uploads');
if (fs.existsSync(uploadsDist)) {
  fs.cpSync(uploadsDist, uploadsRoot, { recursive: true });
}

const siteDataDist = path.join(rootDir, 'dist', 'site-data.json');
const siteDataRoot = path.join(rootDir, 'site-data.json');
if (fs.existsSync(siteDataDist)) {
  fs.copyFileSync(siteDataDist, siteDataRoot);
}

const cnameDist = path.join(rootDir, 'dist', 'CNAME');
const cnameRoot = path.join(rootDir, 'CNAME');
if (fs.existsSync(cnameDist)) {
  fs.copyFileSync(cnameDist, cnameRoot);
}

// Sync SEO, Favicon, Business Card, and .nojekyll files to root
const rootFilesToSync = ['robots.txt', 'sitemap.xml', 'favicon.ico', 'favicon.png', 'favicon-32x32.png', 'favicon-16x16.png', 'apple-touch-icon.png', 'business-card.html', '.nojekyll'];
for (const file of rootFilesToSync) {
  const distFile = path.join(rootDir, 'dist', file);
  const rootFile = path.join(rootDir, file);
  if (fs.existsSync(distFile)) {
    fs.copyFileSync(distFile, rootFile);
  }
}

console.log('Build and multi-target sync completed successfully!');
