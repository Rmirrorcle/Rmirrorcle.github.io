/* global hexo */
'use strict';

// Build-time HTML enhancements for the sunlit Mediterranean theme.
// Everything here is static HTML; scroll motion lives in source/js/med-motion.js.

const REALMS = [
  {
    key: 'literature',
    label: 'Literature',
    glyph: '¶',
    blurb: 'Stories, metaphor, and the textures of human experience.'
  },
  {
    key: 'philosophy',
    label: 'Philosophy',
    glyph: '∴',
    blurb: 'First principles, quiet paradoxes, and clear ways of seeing.'
  },
  {
    key: 'science',
    label: 'Science',
    glyph: 'λ',
    blurb: 'Laws of nature, models of reality, and the joy of figuring out.'
  },
  {
    key: 'technology',
    label: 'Technology',
    glyph: '</>',
    blurb: 'Software, systems, and tools crafted with intention.'
  }
];

// Words wrapped in *asterisks* get an accent colour when they light up.
const STATEMENT =
  'Some ideas arrive like *light* on *water* — brief, bright, and gone unless you catch them. ' +
  'This notebook is where I *catch* them: in stories and arguments, in equations and code.';

const BRAND_MARK_SVG = [
  '<span class="med-brand-mark" aria-hidden="true">',
  '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">',
  '<circle cx="14" cy="11.5" r="5.2" fill="#E39D2E"/>',
  '<path d="M4.5 17.5C7.6 15.6 10.8 15.6 14 17.5C17.2 19.4 20.4 19.4 23.5 17.5" stroke="#16698E" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M7 21.8C9.4 20.4 11.7 20.4 14 21.8C16.3 23.2 18.6 23.2 21 21.8" stroke="#C85A32" stroke-width="1.7" stroke-linecap="round"/>',
  '</svg>',
  '</span>'
].join('');

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function collectCategories(urlFor) {
  const categories = hexo.locals.get('categories');
  const catMap = new Map();
  if (categories && typeof categories.forEach === 'function') {
    categories.forEach(cat => {
      if (cat && cat.name && cat.length > 0) {
        catMap.set(cat.name.trim().toLowerCase(), {
          href: urlFor(cat.path),
          count: cat.length
        });
      }
    });
  }
  return catMap;
}

function countLabel(n) {
  return `${n} ${n === 1 ? 'essay' : 'essays'}`;
}

function buildStatement() {
  const words = STATEMENT.split(/\s+/).filter(Boolean).map(token => {
    const accent = /^\*.*\*[^\w]*$/.test(token) || /^\*[^*]+\*$/.test(token);
    const clean = token.replace(/\*/g, '');
    const cls = accent ? 'med-word med-word-accent' : 'med-word';
    return `<span class="${cls}">${escapeHtml(clean)}</span>`;
  });
  return words.join(' ');
}

function buildHomeSections(urlFor) {
  const heroSrc = urlFor('/images/hero-mediterranean.jpg');
  const catMap = collectCategories(urlFor);
  const categoriesHref = urlFor('/categories/');

  const fieldCards = REALMS.map((realm, i) => {
    const found = catMap.get(realm.key);
    const href = found ? found.href : `${categoriesHref}#realm-${realm.key}`;
    const meta = found ? countLabel(found.count) : 'Coming soon';
    return [
      `<a class="med-field-card med-reveal" data-realm="${realm.key}" href="${href}">`,
      `<span class="med-field-index">0${i + 1}</span>`,
      `<h3 class="med-field-title">${realm.label}</h3>`,
      `<p class="med-field-blurb">${realm.blurb}</p>`,
      '<span class="med-field-foot">',
      `<span class="med-field-meta">${meta}</span>`,
      '<span class="med-field-arrow" aria-hidden="true">',
      '<svg viewBox="0 0 16 16" fill="none"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '</span>',
      '</span>',
      `<span class="med-field-glyph" aria-hidden="true">${escapeHtml(realm.glyph)}</span>`,
      '</a>'
    ].join('');
  }).join('');

  return [
    // 1. Full-bleed landscape hero
    '<section class="med-hero-full" aria-label="Introduction">',
    '<div class="med-hero-media">',
    `<img class="med-hero-img" src="${heroSrc}" alt="Whitewashed village on a Mediterranean cliff above a calm sea at golden hour" fetchpriority="high" decoding="async">`,
    '</div>',
    '<div class="med-hero-shade" aria-hidden="true"></div>',
    '<div class="med-hero-inner">',
    '<p class="med-hero-kicker">A sunlit notebook</p>',
    '<h2 class="med-hero-title">Flashes of thought,<br>under open skies.</h2>',
    '<p class="med-hero-sub">Essays and sudden intuitions across literature, philosophy, science, and technology.</p>',
    '<div class="med-hero-actions">',
    '<a class="med-btn med-btn-primary" href="#latest">Start reading</a>',
    '<a class="med-btn-link" href="#fields">Explore the fields <span aria-hidden="true">›</span></a>',
    '</div>',
    '</div>',
    '<a class="med-scroll-cue" href="#statement" aria-label="Scroll down"><span></span></a>',
    '</section>',

    // 2. Scroll-lit statement (words light up as you scroll)
    '<section class="med-statement" id="statement">',
    '<div class="med-wrap">',
    '<p class="med-eyebrow med-reveal">The notebook</p>',
    `<p class="med-statement-text" data-med-words>${buildStatement()}</p>`,
    '</div>',
    '</section>',

    // 3. Four fields bento grid
    '<section class="med-fields" id="fields">',
    '<div class="med-wrap">',
    '<div class="med-section-head med-reveal">',
    '<p class="med-eyebrow">Fields of inquiry</p>',
    '<h2 class="med-display">Four horizons.<br><span class="med-display-muted">One curious mind.</span></h2>',
    '</div>',
    `<div class="med-field-grid">${fieldCards}</div>`,
    '</div>',
    '</section>'
  ].join('\n');
}

function addBodyClass(str, cls) {
  return str.replace(/<body([^>]*)>/, (match, attrs) => {
    if (/\sclass="/.test(attrs)) {
      return `<body${attrs.replace(/\sclass="([^"]*)"/, ` class="$1 ${cls}"`)}>`;
    }
    return `<body class="${cls}"${attrs}>`;
  });
}

hexo.extend.filter.register('after_render:html', function(str, data) {
  if (!str || typeof str !== 'string') return str;

  const urlFor = hexo.extend.helper.get('url_for').bind(hexo);

  // Brand mark in the navigation bar
  if (!str.includes('med-brand-mark')) {
    str = str.replace(/(<a[^>]*class="brand"[^>]*>\s*)/, `$1${BRAND_MARK_SVG}`);
  }

  // Colour-coded category pills in post meta
  str = str.replace(
    /<a([^>]*href="[^"]*\/categories\/[^"]*"[^>]*)><span itemprop="name">([^<]+)<\/span><\/a>/g,
    (match, attrs, catName) => {
      const clean = catName.trim().toLowerCase();
      return `<a${attrs} data-realm="${clean}" class="med-cat-pill"><span itemprop="name">${catName}</span></a>`;
    }
  );

  // Homepage (page 1): full-bleed hero, statement, and fields before <main>
  const isHome = str.includes('class="main-inner index posts-expand"');
  const isFirstPage = !data || !data.page || !data.page.current || data.page.current === 1;

  if (isHome && isFirstPage && !str.includes('med-hero-full')) {
    str = addBodyClass(str, 'med-has-hero');
    str = str.replace('<main class="main">', `${buildHomeSections(urlFor)}\n<main class="main">`);
    str = str.replace(
      /(<div class="main-inner index posts-expand">)/,
      '$1\n<div class="med-section-head med-reveal" id="latest"><p class="med-eyebrow">Journal</p><h2 class="med-display">Latest writing.</h2></div>'
    );
  } else if (!str.includes('med-inner-page')) {
    str = addBodyClass(str, 'med-inner-page');
  }

  // Categories page: Four Horizons overview grid
  if (str.includes('class="category-all-page"') && !str.includes('med-realms-grid')) {
    const catMap = collectCategories(urlFor);
    const cardsHtml = REALMS.map(realm => {
      const found = catMap.get(realm.key);
      const badge = found
        ? `<span class="med-realm-count">${countLabel(found.count)}</span>`
        : '<span class="med-realm-count is-upcoming">Coming soon</span>';
      const inner = [
        '<div class="med-realm-card-top">',
        `<span class="med-realm-card-title">${realm.label}</span>`,
        badge,
        '</div>',
        `<p class="med-realm-card-blurb">${realm.blurb}</p>`,
        `<span class="med-realm-glyph" aria-hidden="true">${escapeHtml(realm.glyph)}</span>`
      ].join('');

      if (found) {
        return `<a id="realm-${realm.key}" class="med-realm-card is-active" data-realm="${realm.key}" href="${found.href}">${inner}</a>`;
      }
      return `<div id="realm-${realm.key}" class="med-realm-card" data-realm="${realm.key}">${inner}</div>`;
    }).join('');

    str = str.replace(
      /(<div class="category-all-page">)/,
      `$1\n<p class="med-realms-intro">Four connected horizons of curiosity. As new flashes of thought are written, each field gathers its essays here.</p><div class="med-realms-grid">${cardsHtml}</div>`
    );
  }

  return str;
});
