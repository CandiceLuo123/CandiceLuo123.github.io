/**
 * Generate the 1200×630 Open Graph image at public/og.png.
 *
 *   npm run og
 *
 * The illustration is an SVG rendered with sharp. Text uses widely available
 * system fonts; if you need pixel-perfect typography, replace public/og.png
 * with your own design (keep it 1200×630 and under ~300 KB).
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'public', 'og.png');

const W = 1200;
const H = 630;

const serif = `'Fraunces', 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STSong', 'SimSun', Georgia, serif`;
const sans = `'Manrope', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Helvetica Neue', Arial, sans-serif`;
const mono = `'JetBrains Mono', 'Cascadia Mono', Consolas, 'Courier New', monospace`;

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#dc5a2d" stop-opacity=".22"/>
      <stop offset="100%" stop-color="#dc5a2d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sun" cx="34%" cy="30%" r="80%">
      <stop offset="0%" stop-color="#f3ae56"/>
      <stop offset="48%" stop-color="#e16a34"/>
      <stop offset="100%" stop-color="#d65427"/>
    </radialGradient>
    <linearGradient id="sceneSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f1e4cc"/>
      <stop offset="100%" stop-color="#e6cfae"/>
    </linearGradient>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="#1c1a17" fill-opacity=".14"/>
    </pattern>
    <clipPath id="sceneClip">
      <rect x="742" y="86" width="386" height="458" rx="22"/>
    </clipPath>
    <clipPath id="posterClip">
      <rect x="712" y="56" width="446" height="518" rx="34"/>
    </clipPath>
  </defs>

  <!-- Paper -->
  <rect width="${W}" height="${H}" fill="#f3eee4"/>
  <rect width="${W}" height="${H}" fill="url(#dots)" opacity=".55"/>
  <ellipse cx="985" cy="310" rx="330" ry="300" fill="url(#glow)"/>

  <!-- Top bar -->
  <text x="76" y="86" font-family="${mono}" font-size="16" font-weight="600" letter-spacing="4" fill="#b9421d">YOUYU JOURNAL · 个人志</text>
  <text x="76" y="112" font-family="${mono}" font-size="13" letter-spacing="3" fill="#756d61">ISSUE 01 — 2026</text>
  <line x1="76" y1="140" x2="640" y2="140" stroke="#1c1a17" stroke-opacity=".16"/>

  <!-- Headline -->
  <text x="70" y="330" font-family="${serif}" font-size="188" font-weight="700" letter-spacing="6" fill="#1c1a17">有余</text>
  <text x="82" y="382" font-family="${serif}" font-size="36" font-style="italic" font-weight="400" fill="#b9421d">leave a little room.</text>

  <!-- Tagline -->
  <text x="76" y="462" font-family="${sans}" font-size="28" font-weight="600" fill="#1c1a17">在代码与生活之间，留一点余地。</text>
  <text x="76" y="502" font-family="${sans}" font-size="19" font-weight="400" fill="#756d61">记录设计、技术、阅读与日常里，值得慢下来想一想的事。</text>

  <!-- Footer -->
  <g transform="translate(76, 560)">
    <circle cx="10" cy="-6" r="5" fill="#4d9a72"/>
    <text x="26" y="0" font-family="${mono}" font-size="15" letter-spacing="1.5" fill="#423c34">candiceluo123.github.io</text>
    <text x="290" y="0" font-family="${mono}" font-size="15" letter-spacing="1.5" fill="#756d61">/ Ranluo</text>
  </g>

  <!-- Poster -->
  <g transform="rotate(2.4 935 315)">
    <rect x="712" y="56" width="446" height="518" rx="34" fill="#f8f2e7" stroke="#1c1a17" stroke-opacity=".18"/>
    <rect x="732" y="76" width="406" height="478" rx="26" fill="none" stroke="#1c1a17" stroke-opacity=".07"/>
    <text x="742" y="116" font-family="${mono}" font-size="13" font-weight="600" letter-spacing="2.4" fill="#70685b">YOUYU · NO. 01</text>
    <text x="1138" y="116" text-anchor="end" font-family="${mono}" font-size="13" letter-spacing="2.4" fill="#70685b">EST. 2026</text>

    <g clip-path="url(#sceneClip)">
      <rect x="742" y="132" width="386" height="412" fill="url(#sceneSky)"/>
      <circle cx="1052" cy="292" r="132" fill="url(#sun)"/>
      <circle cx="1052" cy="292" r="158" fill="none" stroke="#1c1a17" stroke-opacity=".3" stroke-width="1.6" stroke-dasharray="3 10"/>
      <g fill="none" stroke="#1c1a17" stroke-width="2.6" stroke-linecap="round" opacity=".62">
        <path d="M792 232c9-9 17-9 25 0 9-9 17-9 25 0"/>
        <path d="M858 200c6-6 13-6 19 0 6-6 13-6 20 0"/>
        <path d="M1104 170c5-5 10-5 15 0 5-5 10-5 15 0"/>
      </g>
      <path d="M700 440C810 372 900 396 980 426c86 32 152 4 230-28v160H700Z" fill="#2b4a3e"/>
      <path d="M700 496c104-46 194-28 280 4 78 30 150 18 230-14v90H700Z" fill="#152c24"/>
      <text x="770" y="474" font-family="${serif}" font-size="132" font-weight="700" fill="#f6f0e3">余</text>
      <text x="776" y="510" font-family="${sans}" font-size="17" letter-spacing="7" fill="#f6f0e3" fill-opacity=".84">慢慢来，比较快</text>
    </g>
    <text x="742" y="572" font-family="${sans}" font-size="14" fill="#70685b">一本关于设计、代码与日常的个人志</text>
    <circle cx="1126" cy="567" r="5" fill="#dc5a2d"/>
  </g>

  <!-- Stamp -->
  <g transform="translate(662, 134) rotate(-9)">
    <circle cx="0" cy="0" r="50" fill="#dc5a2d"/>
    <circle cx="0" cy="0" r="43" fill="none" stroke="#f6f0e3" stroke-opacity=".6" stroke-dasharray="3 5"/>
    <text x="0" y="-12" text-anchor="middle" font-family="${mono}" font-size="9" font-weight="600" letter-spacing="1.8" fill="#f6f0e3">KEEP</text>
    <text x="0" y="9" text-anchor="middle" font-family="${sans}" font-size="16" font-weight="700" letter-spacing="2" fill="#f6f0e3">好奇</text>
    <text x="0" y="24" text-anchor="middle" font-family="${mono}" font-size="8" letter-spacing="1.5" fill="#f6f0e3">SINCE 2026</text>
  </g>
</svg>
`;

await mkdir(path.dirname(outFile), { recursive: true });
const info = await sharp(Buffer.from(svg), { density: 96 })
  .png({ compressionLevel: 9, palette: true, quality: 92 })
  .toFile(outFile);

console.log(`Generated ${path.relative(root, outFile)} (${W}×${H}, ${(info.size / 1024).toFixed(1)} KB)`);
