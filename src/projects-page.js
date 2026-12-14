import pb from './pb.js';
import { getCachedSsoToken } from './sso-tokens.js';

// Each category is a tab in the menu bar. Each group within a category gets
// its own sub-heading and a naming prefix ("<prefix> - <customer>") for its
// cards. A group with prefix:null renders its card(s) with no prefix, and a
// category with a single prefix:null group renders no sub-heading either
// (used for the one-off Instruction Manual / Internal Projects tabs).
const CATEGORIES = [
  {
    id: 'retail',
    label: 'Retail Stores',
    groups: [
      {
        heading: 'Clothing Brands',
        prefix: 'Clothing Brand',
        items: [
          { name: 'TechnoSport',   url: '/technoSport/', logo: 'https://d2uimaqek2eby3.cloudfront.net/TechnoSport/Technosport-logo.png' },
          { name: 'US-Polo',       url: '/usPolo/',       logo: 'https://d2uimaqek2eby3.cloudfront.net/US-Polo/US_Polo_Logo.png' },
          { name: 'Rnb',           url: 'https://rnb.xenreality.com/', ssoCollection: 'bata_users', logo: 'https://d2uimaqek2eby3.cloudfront.net/RnB/RnB_logo.png' },
          { name: 'Kalyan Kendra', url: '/kalyanKendra/', logo: 'https://d2uimaqek2eby3.cloudfront.net/Kalyan-Kendra/Kalyan-Kendra_logo.png' },
        ],
      },
      {
        heading: 'Jewellery Store',
        prefix: 'Jewellery Store',
        items: [
          { name: 'Kushals', url: '/kushals/', logo: 'https://d2uimaqek2eby3.cloudfront.net/Kushals/Kushals_New_Logo_.avif' },
        ],
      },
      {
        heading: 'Electronic Store',
        prefix: 'Electronic Store',
        items: [
          { name: 'Reliance', url: '/reliance/', logo: 'https://d2uimaqek2eby3.cloudfront.net/reliance_demos/Reliance_logo.webp' },
        ],
      },
      {
        heading: 'Supermarkets / Malls',
        prefix: 'Supermarket/Mall',
        items: [
          { name: 'Carrefour',    url: 'https://carrefour.xenreality.com/', ssoCollection: 'bata_users', logo: 'https://d2uimaqek2eby3.cloudfront.net/Carrefour/Carrefour-Logo.svg' },
          { name: 'V Bazaar',     url: '/vBazaar/',     logo: 'https://d2uimaqek2eby3.cloudfront.net/V%20Bazaar/V-Bazaar-logo.png' },
          { name: 'Safeer Group', url: '/safeerGroup/' },
          { name: 'Hilite Mall',  url: '/hiliteMallParking/', logo: 'https://d2uimaqek2eby3.cloudfront.net/Hilite-Mall/hilite-mall-logo.svg' },
        ],
      },
      {
        heading: 'Music Instruments Store',
        prefix: 'Music Instruments Store',
        items: [
          { name: 'Thomsun Yamaha', url: '/yamaha/', logo: 'https://d2uimaqek2eby3.cloudfront.net/Yamaha/thomsun.png' },
        ],
      },
    ],
  },
  {
    id: 'restaurants',
    label: 'Restaurants',
    groups: [
      {
        heading: null,
        prefix: 'Restaurant',
        items: [
          { name: 'Halli Mane', url: '/halliMane/', logo: 'https://d2uimaqek2eby3.cloudfront.net/Halli-Mane/halli_mane_logo.png' },
          { name: 'Paragon',    url: '/paragon/',    logo: 'https://d2uimaqek2eby3.cloudfront.net/Paragon/paragon_logo.jfif' },
          { name: 'Chicking',   url: '/chicking/',   logo: 'https://d2uimaqek2eby3.cloudfront.net/Chicking/chicking-logo.png' },
        ],
      },
    ],
  },
  {
    id: 'logistics',
    label: 'Logistics / Food Supply Chain',
    groups: [
      {
        heading: null,
        prefix: null,
        items: [
          { name: 'Rasoi King', url: '/rasoiKing/', logo: 'https://d2uimaqek2eby3.cloudfront.net/Rasoi/Rasoi_King_Logo.png' },
          { name: 'Wastelink',  url: '/wastelink/', logo: 'https://d2uimaqek2eby3.cloudfront.net/Wastelink/Wastelink_Logo.png' },
        ],
      },
    ],
  },
  {
    id: 'instructions',
    label: 'Instruction Manual',
    groups: [
      {
        heading: null,
        prefix: null,
        items: [
          { name: 'Instruction Manual', url: '/instructions/' },
        ],
      },
    ],
  },
  {
    id: 'internal',
    label: 'Internal Projects',
    groups: [
      {
        heading: null,
        prefix: null,
        items: [
          { name: 'Label Studio Projects', url: '/label-studio-projects/', employeeOnly: true },
        ],
      },
    ],
  },
];

// Lucide-style (24px grid, 2px stroke, round caps/joins) icons for each
// category tab — purely decorative, the category ids/labels/routing below
// are unchanged.
const CATEGORY_ICONS = {
  retail: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  restaurants: '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3Zm0 0v7"/>',
  logistics: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  instructions: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  internal: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
};

function categoryIconSvg(catId) {
  const body = CATEGORY_ICONS[catId];
  if (!body) return '';
  return `<svg class="category-tab-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// The XenTrack mark (scan-frame glyph + wordmark), reused verbatim from the
// xen monorepo's XenTrackLogo (apps/dashboard/components/xt/xentrack-logo.tsx)
// so the header matches it exactly.
const XENTRACK_WORDMARK_PATH = 'M800.693 42.6133L806.001 33.8589L800.693 25.2533H803.049L807.315 32.1725L811.383 25.2533H813.715L808.406 33.9333L813.739 42.6133H811.383L807.092 35.6197L803.049 42.6133H800.693ZM821.135 42.9109C819.963 42.9109 818.919 42.6381 818.011 42.0925C817.119 41.5469 816.415 40.7865 815.903 39.8109C815.391 38.8189 815.135 37.6697 815.135 36.3637C815.135 35.0409 815.383 33.8921 815.879 32.9165C816.391 31.9409 817.103 31.1805 818.011 30.6349C818.935 30.0893 819.995 29.8165 821.187 29.8165C822.407 29.8165 823.443 30.0893 824.287 30.6349C825.147 31.1805 825.799 31.8997 826.243 32.7925C826.707 33.6689 826.939 34.6361 826.939 35.6941C826.939 35.8593 826.939 36.0329 826.939 36.2149C826.939 36.3969 826.931 36.6033 826.915 36.8349H816.695V35.2229H824.907C824.855 34.0821 824.475 33.1893 823.763 32.5445C823.071 31.8997 822.195 31.5773 821.135 31.5773C820.423 31.5773 819.763 31.7425 819.151 32.0733C818.555 32.3873 818.079 32.8585 817.715 33.4869C817.351 34.0985 817.167 34.8673 817.167 35.7933V36.4877C817.167 37.5129 817.351 38.3725 817.715 39.0669C818.095 39.7613 818.583 40.2821 819.175 40.6293C819.787 40.9765 820.443 41.1501 821.135 41.1501C822.011 41.1501 822.731 40.9601 823.295 40.5797C823.871 40.1829 824.287 39.6537 824.535 38.9925H826.591C826.395 39.7365 826.047 40.4061 825.551 41.0013C825.055 41.5965 824.435 42.0677 823.691 42.4149C822.963 42.7457 822.111 42.9109 821.135 42.9109ZM829.751 42.6133V30.1141H831.635L831.735 32.2965C832.131 31.5193 832.695 30.9161 833.419 30.4861C834.163 30.0397 835.007 29.8165 835.951 29.8165C836.927 29.8165 837.767 30.0149 838.479 30.4117C839.191 30.7921 839.743 31.3789 840.143 32.1725C840.539 32.9497 840.735 33.9417 840.735 35.1485V42.6133H838.655V35.3717C838.655 34.1153 838.371 33.1729 837.811 32.5445C837.263 31.9161 836.487 31.6021 835.479 31.6021C834.783 31.6021 834.163 31.7757 833.619 32.1229C833.075 32.4537 832.635 32.9413 832.303 33.5861C831.991 34.2145 831.835 34.9997 831.835 35.9421V42.6133H829.751ZM848.059 42.6133V27.6589H842.951V25.2533H856.119V27.6589H851.011V42.6133H848.059ZM857.235 42.6133V30.1141H859.891L860.163 32.4453C860.459 31.8997 860.831 31.4369 861.279 31.0565C861.727 30.6597 862.247 30.3537 862.843 30.1389C863.455 29.9241 864.123 29.8165 864.851 29.8165V32.9661H863.807C863.311 32.9661 862.843 33.0321 862.395 33.1645C861.947 33.2801 861.559 33.4785 861.231 33.7597C860.915 34.0241 860.667 34.3961 860.487 34.8757C860.303 35.3385 860.211 35.9257 860.211 36.6365V42.6133H857.235ZM871.259 42.9109C870.235 42.9109 869.383 42.7373 868.707 42.3901C868.027 42.0429 867.523 41.5801 867.195 41.0013C866.863 40.4225 866.699 39.7945 866.699 39.1165C866.699 38.3229 866.895 37.6369 867.291 37.0581C867.707 36.4793 868.311 36.0329 869.103 35.7189C869.895 35.3881 870.871 35.2229 872.031 35.2229H875.179C875.179 34.5617 875.087 34.0161 874.907 33.5861C874.723 33.1397 874.443 32.8089 874.063 32.5941C873.683 32.3793 873.195 32.2717 872.599 32.2717C871.923 32.2717 871.343 32.4289 870.863 32.7429C870.383 33.0405 870.087 33.5033 869.971 34.1317H867.043C867.143 33.2389 867.443 32.4785 867.939 31.8501C868.435 31.2053 869.087 30.7093 869.895 30.3621C870.723 29.9985 871.623 29.8165 872.599 29.8165C873.775 29.8165 874.775 30.0233 875.599 30.4365C876.427 30.8333 877.055 31.4121 877.487 32.1725C877.931 32.9165 878.155 33.8177 878.155 34.8757V42.6133H875.627L875.327 40.6045C875.163 40.9353 874.947 41.2409 874.683 41.5221C874.435 41.8033 874.147 42.0513 873.815 42.2661C873.483 42.4645 873.103 42.6217 872.675 42.7373C872.259 42.8529 871.791 42.9109 871.259 42.9109ZM871.931 40.5549C872.411 40.5549 872.831 40.4721 873.195 40.3069C873.575 40.1249 873.899 39.8769 874.163 39.5629C874.443 39.2321 874.659 38.8685 874.807 38.4717C874.955 38.0749 875.055 37.6533 875.103 37.2069V37.1573H872.351C871.771 37.1573 871.295 37.2317 870.915 37.3805C870.531 37.5129 870.259 37.7113 870.095 37.9757C869.931 38.2401 869.847 38.5461 869.847 38.8933C869.847 39.2405 869.931 39.5381 870.095 39.7861C870.259 40.0341 870.499 40.2241 870.815 40.3565C871.127 40.4889 871.499 40.5549 871.931 40.5549ZM887.263 42.9109C886.039 42.9109 884.939 42.6381 883.963 42.0925C883.003 41.5305 882.251 40.7617 881.707 39.7861C881.179 38.7941 880.911 37.6697 880.911 36.4133C880.911 35.1073 881.179 33.9665 881.707 32.9909C882.251 31.9989 883.003 31.2217 883.963 30.6597C884.939 30.0977 886.047 29.8165 887.287 29.8165C888.839 29.8165 890.147 30.2297 891.203 31.0565C892.263 31.8665 892.939 32.9825 893.239 34.4045H890.115C889.947 33.7761 889.603 33.2801 889.071 32.9165C888.559 32.5529 887.947 32.3709 887.235 32.3709C886.627 32.3709 886.063 32.5281 885.551 32.8421C885.055 33.1561 884.659 33.6109 884.359 34.2061C884.079 34.8013 883.939 35.5205 883.939 36.3637C883.939 37.0085 884.023 37.5789 884.187 38.0749C884.351 38.5709 884.583 38.9925 884.879 39.3397C885.195 39.6705 885.551 39.9265 885.947 40.1085C886.343 40.2905 886.775 40.3813 887.235 40.3813C887.715 40.3813 888.147 40.3069 888.527 40.1581C888.923 39.9929 889.255 39.7529 889.519 39.4389C889.799 39.1249 889.999 38.7529 890.115 38.3229H893.239C892.939 39.7117 892.263 40.8277 891.203 41.6709C890.147 42.4977 888.831 42.9109 887.263 42.9109ZM904.167 42.6133L898.639 35.7685L903.599 30.1141H907.143L900.967 36.9837V34.6773L907.887 42.6133H904.167ZM896.107 42.6133V24.7573H899.083V42.6133H896.107Z';
const XENTRACK_LOGO_SVG = `
  <svg viewBox="755 13 154 38" role="img" aria-label="XenTrack" class="xentrack-logo" fill="none">
    <g stroke-width="1.9" stroke-linejoin="round">
      <path d="M761.71 14.3672H756.611V19.51M791.573 19.51V14.3672H786.475M756.611 44.4896V49.6324H761.71M786.475 49.6324H791.573V44.4896" stroke="#2D3293" stroke-linecap="square"/>
      <path d="M773 26.122C773 27.7452 771.696 29.0608 770.087 29.0608C768.478 29.0608 767.174 27.7452 767.174 26.122C767.174 24.4992 768.478 23.1836 770.087 23.1836C771.696 23.1836 773 24.4992 773 26.122Z" stroke="#2D3293" stroke-linecap="round"/>
      <path d="M764.26 41.1835V36.4079C764.26 32.7343 766.809 31.2651 770.087 31.2651C773.364 31.2651 775.913 32.7343 775.913 36.4079V41.1835H764.26Z" stroke="#2D3293" stroke-linecap="round"/>
      <path d="M782.292 24.8222C782.292 26.2638 781.11 27.4326 779.652 27.4326C778.194 27.4326 777.012 26.2638 777.012 24.8222C777.012 23.3802 778.194 22.2114 779.652 22.2114C781.11 22.2114 782.292 23.3802 782.292 24.8222Z" stroke="#F48220" stroke-linecap="round"/>
      <path d="M779.322 29.7178C782.292 29.7178 784.272 31.3494 784.272 34.2862V38.2022H779.322" stroke="#F48220" stroke-linecap="round"/>
    </g>
    <path d="${XENTRACK_WORDMARK_PATH}" fill="#2D3293"/>
  </svg>`;

const PALETTE = [
  '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b',
  '#ef4444', '#06b6d4', '#f97316', '#ec4899',
  '#14b8a6', '#6366f1', '#84cc16', '#a855f7',
];

function accentColor(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0x7fffffff;
  return PALETTE[h % PALETTE.length];
}

// Blank/missing role = Xen Employee (default), so existing accounts keep full access.
function isEmployee(role) {
  return !role || role === 'employee';
}

function cardHTML(item, displayName, searchText) {
  const initial = item.name.charAt(0).toUpperCase();
  const color   = accentColor(item.name);
  const search  = (searchText || displayName).toLowerCase();
  const avatar  = item.logo
    ? `<div class="project-avatar project-avatar--logo"><img src="${item.logo}" alt="${item.name}" loading="lazy" /></div>`
    : `<div class="project-avatar" style="background:${color}22;color:${color}">${initial}</div>`;

  if (!item.url) {
    return `
      <div class="project-card project-card--disabled" data-search="${search}">
        ${avatar}
        <span class="project-name">${displayName}</span>
        <span class="coming-soon-badge">Coming Soon</span>
      </div>`;
  }

  const sso = item.ssoCollection ? ` data-sso="${item.ssoCollection}"` : '';
  return `
    <a class="project-card" href="${item.url}" target="_blank" rel="noopener noreferrer"
       style="--accent:${color}" data-search="${search}"${sso}>
      ${avatar}
      <span class="project-name">${displayName}</span>
      <svg class="external-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor"
           stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 3h6v6M17 3l-8 8M8 5H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-4"/>
      </svg>
    </a>`;
}

// Role-filters the category tree and drops any group/category left empty.
function visibleCategories(role) {
  return CATEGORIES
    .map((cat) => {
      const groups = cat.groups
        .map((g) => ({ ...g, items: g.items.filter((it) => !it.employeeOnly || isEmployee(role)) }))
        .filter((g) => g.items.length > 0);
      return { ...cat, groups };
    })
    .filter((cat) => cat.groups.length > 0);
}

function groupHTML(group, showHeading = true) {
  const cards = group.items
    .map((it) => cardHTML(it, it.name, group.prefix ? `${group.prefix} ${it.name}` : it.name))
    .join('');
  const heading = showHeading && group.heading ? `<h2 class="group-heading">${group.heading}</h2>` : '';
  return `<section class="group-section">${heading}<div class="projects-grid">${cards}</div></section>`;
}

// A category with several groups (e.g. Retail Stores' Clothing Brands,
// Jewellery Store, Electronic Store, ...) gets its own sub-tab row instead of
// stacking every group's section one after another — a group with just one
// card otherwise reads as mostly empty scroll space under its heading. A
// category with only one group (Restaurants, Instruction Manual, Internal
// Projects) just renders that group directly, no sub-tabs needed.
function categoryBodyHTML(category) {
  if (category.groups.length <= 1) {
    return category.groups.map((g) => groupHTML(g)).join('');
  }
  const tabs = category.groups
    .map((g, i) => `<button type="button" class="subcategory-tab${i === 0 ? ' active' : ''}" data-group-index="${i}">${g.heading || g.prefix}</button>`)
    .join('');
  return `
    <nav class="subcategory-tabs">${tabs}</nav>
    <div id="subcategory-body">${groupHTML(category.groups[0], false)}</div>
  `;
}

export function renderProjectsPage(appEl, onLogout) {
  const role = pb.authStore.record?.role;
  const cats = visibleCategories(role);

  appEl.innerHTML = `
    <div class="app-shell">
      <aside class="side-menu">
        <div class="side-menu-brand">
          <img src="/xenlogo.png" alt="XenReality" class="side-menu-logo" />
        </div>
        <nav class="side-menu-nav" id="category-tabs" aria-label="Categories">
          ${cats.map((cat, i) => `<button type="button" class="category-tab${i === 0 ? ' active' : ''}" data-cat="${cat.id}">${categoryIconSvg(cat.id)}<span>${cat.label}</span></button>`).join('')}
        </nav>
        <div class="side-menu-spacer"></div>
        <div class="side-menu-footer">
          <button id="logout-btn" class="side-logout-btn" title="Sign out">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div class="main-col">
        <header class="topbar">
          <button type="button" id="mobile-nav-toggle" class="mobile-nav-toggle" aria-label="Open categories" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
          </button>
          ${XENTRACK_LOGO_SVG}
        </header>

        <div class="mobile-nav-slot" id="mobile-nav-slot"></div>

        <main class="projects-main">
          <div class="page-head">
            <h1 class="page-title">XenTrack PoCs</h1>
            <div class="search-wrap">
              <svg class="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                   stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="8.5" cy="8.5" r="5.5"/>
                <line x1="13" y1="13" x2="18" y2="18"/>
              </svg>
              <input id="search-input" class="search-input" type="text"
                     placeholder="Search projects…" autocomplete="off" />
            </div>
          </div>
          <div id="category-body"></div>
          <p id="no-results" class="no-results hidden">No projects match your search.</p>
        </main>
      </div>
    </div>
  `;

  appEl.querySelector('#logout-btn').addEventListener('click', onLogout);

  const tabsEl   = appEl.querySelector('#category-tabs');
  const bodyEl   = appEl.querySelector('#category-body');
  const input    = appEl.querySelector('#search-input');
  const noRes    = appEl.querySelector('#no-results');

  // Below the sidebar's own `lg`-and-up breakpoint, the category nav is the
  // same single <nav> element (no duplicate markup/listeners) — it just gets
  // physically moved into a collapsible slot below the header, opened by the
  // hamburger button, instead of sitting in the (now logo + sign-out only)
  // top bar.
  const sideMenuEl     = appEl.querySelector('.side-menu');
  const sideMenuSpacer = appEl.querySelector('.side-menu-spacer');
  const mobileNavSlot  = appEl.querySelector('#mobile-nav-slot');
  const mobileNavToggle = appEl.querySelector('#mobile-nav-toggle');
  const mobileNavQuery = window.matchMedia('(max-width: 1024px)');

  function closeMobileNav() {
    mobileNavSlot.classList.remove('is-open');
    mobileNavToggle.setAttribute('aria-expanded', 'false');
  }

  function placeNavForViewport() {
    if (mobileNavQuery.matches) {
      if (tabsEl.parentElement !== mobileNavSlot) mobileNavSlot.appendChild(tabsEl);
    } else {
      if (tabsEl.parentElement !== sideMenuEl) sideMenuEl.insertBefore(tabsEl, sideMenuSpacer);
      closeMobileNav();
    }
  }
  placeNavForViewport();
  mobileNavQuery.addEventListener('change', placeNavForViewport);

  mobileNavToggle.addEventListener('click', () => {
    const open = mobileNavSlot.classList.toggle('is-open');
    mobileNavToggle.setAttribute('aria-expanded', String(open));
  });

  function applySearch() {
    const q = input.value.trim().toLowerCase();
    const cards = Array.from(bodyEl.querySelectorAll('.project-card'));
    let visible = 0;
    cards.forEach((card) => {
      const match = !q || card.dataset.search.includes(q);
      card.classList.toggle('hidden', !match);
      if (match) visible++;
    });
    bodyEl.querySelectorAll('.group-section').forEach((section) => {
      const anyVisible = section.querySelectorAll('.project-card:not(.hidden)').length > 0;
      section.classList.toggle('hidden', !anyVisible);
    });
    noRes.classList.toggle('hidden', visible > 0 || cards.length === 0);
  }

  let activeCat = null;

  function showCategory(id) {
    const cat = cats.find((c) => c.id === id) || cats[0];
    if (!cat) { bodyEl.innerHTML = ''; return; }
    activeCat = cat;
    bodyEl.innerHTML = categoryBodyHTML(cat);
    tabsEl.querySelectorAll('.category-tab').forEach((b) => b.classList.toggle('active', b.dataset.cat === cat.id));
    input.value = '';
    applySearch();
  }

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.category-tab');
    if (btn) { showCategory(btn.dataset.cat); closeMobileNav(); }
  });

  bodyEl.addEventListener('click', (e) => {
    const subTab = e.target.closest('.subcategory-tab');
    if (subTab) {
      const group = activeCat?.groups[Number(subTab.dataset.groupIndex)];
      const subBody = bodyEl.querySelector('#subcategory-body');
      if (group && subBody) {
        bodyEl.querySelectorAll('.subcategory-tab').forEach((b) => b.classList.toggle('active', b === subTab));
        subBody.innerHTML = groupHTML(group, false);
        input.value = '';
        applySearch();
      }
      return;
    }

    // Resolved at click time, not render time: the silent SSO login (see
    // src/sso-tokens.js) is still in flight when this page first renders, so
    // baking a token into the href up front could miss it. By the time
    // someone actually clicks, it's had time to land.
    const a = e.target.closest('a.project-card[data-sso]');
    if (!a) return;
    const token = getCachedSsoToken(a.dataset.sso);
    if (!token) return;
    try {
      const u = new URL(a.href);
      u.searchParams.set('pbtoken', token);
      a.href = u.toString();
    } catch { /* leave href as-is */ }
  });

  input.addEventListener('input', applySearch);

  if (cats.length) showCategory(cats[0].id);
}
