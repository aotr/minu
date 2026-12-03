/* Snapshot the API reference for a released version.
   Usage: node scripts/archive-api-docs.js <version> <gzipLabel> <tests> [file|git:<rev>]
   Examples:
     node scripts/archive-api-docs.js 1.8.0 "4.1 KB" 31 git:v1.8.0
     node scripts/archive-api-docs.js 1.7.0 "4.0 KB" 22 git:8e09251 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const [version, gzipLabel, tests, source = 'docs/index.html'] = process.argv.slice(2);

if (!/^\d+\.\d+\.\d+$/.test(version || '') || !gzipLabel || !tests) {
    console.error('usage: node scripts/archive-api-docs.js <version> <gzipLabel> <tests> [file|git:<rev>]');
    process.exit(1);
}

const read = (value) => value.startsWith('git:')
    ? execSync(`git show ${value.slice(4)}:docs/index.html`, { cwd: ROOT, encoding: 'utf8' })
    : fs.readFileSync(path.join(ROOT, value), 'utf8');

const sortVersions = (list) => list.sort((a, b) => {
    const [a1, a2, a3] = a.split('.').map(Number);
    const [b1, b2, b3] = b.split('.').map(Number);
    return b1 - a1 || b2 - a2 || b3 - a3;
});

const latest = require(path.join(ROOT, 'package.json')).version;
const archiveRoot = path.join(ROOT, 'docs/v');
const archived = fs.existsSync(archiveRoot)
    ? fs.readdirSync(archiveRoot).filter((name) => /^\d+\.\d+\.\d+$/.test(name) && name !== version)
    : [];
const versions = sortVersions([...new Set([latest, version, ...archived])]);

let html = read(source);

// Identity: own title and canonical URL.
html = html.replace(/<title>[^<]*<\/title>/, `<title>Minu ${version} — API reference</title>`);
html = html.replace(/<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="https://aotr.github.io/minu/v/${version}/">`);

// Freeze release numbers and drop the live stamper.
html = html.replace(/(data-release="version">)[^<]*(<)/g, `$1${version}$2`);
html = html.replace(/(data-release="gzipLabel">)[^<]*(<)/g, `$1${gzipLabel}$2`);
html = html.replace(/(data-release="tests">)[^<]*(<)/g, `$1${tests}$2`);
html = html.replace(/\s*<script src="release\.js"><\/script>/, '');

// One directory deeper: prefix every relative asset and link. Values starting
// with "/" are root-relative or code samples, so they stay as written.
html = html.replace(/\b(href|src|minu-get)="(?!https?:|#|\/|mailto:)([^"]+)"/g,
    (match, attr, value) => (value === './' ? match : `${attr}="../../${value}"`));

// Archive banner.
html = html.replace('<body>', `<body>
    <div class="archive-note">
        <p><strong>Archived reference.</strong> This page documents Minu ${version}. <a href="../../">Read the latest (${latest})</a>.</p>
    </div>`);

// Version picker at the top of the sidebar.
const links = versions.map((entry) => {
    const href = entry === latest ? '../../' : entry === version ? './' : `../${entry}/`;
    const current = entry === version ? ' aria-current="true"' : '';
    return `<a href="${href}"${current}>${entry}${entry === latest ? ' (latest)' : ''}</a>`;
});
const picker = `<nav class="doc-versions" aria-label="Documentation versions">
                <span>Docs for</span>
                ${links.join('\n                ')}
            </nav>`;
html = html.replace(/(<aside class="api-sidebar">\s*<p class="eyebrow">Reference<\/p>)/, `$1\n            ${picker}`);

const outDir = path.join(archiveRoot, version);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`archived ${version} -> docs/v/${version}/index.html (${versions.join(', ')})`);
