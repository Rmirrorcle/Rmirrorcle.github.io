/* global hexo */
'use strict';

const REALMS = [
  {
    key: 'literature',
    label: 'Literature',
    blurb: 'Stories, metaphor, language, and reflections on books and human experience.'
  },
  {
    key: 'philosophy',
    label: 'Philosophy',
    blurb: 'First principles, quiet paradoxes, ethics, and clear ways of seeing.'
  },
  {
    key: 'science',
    label: 'Science',
    blurb: 'Laws of nature, models of reality, and curiosity about how the world works.'
  },
  {
    key: 'technology',
    label: 'Technology',
    blurb: 'Software craft, systems, experiments, and tools built with intention.'
  }
];

const BRAND_MARK_SVG = [
  '<span class="med-brand-mark" aria-hidden="true">',
  '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">',
  '<circle cx="14" cy="11.5" r="5.2" fill="#E39D2E"/>',
  '<path d="M4.5 17.5C7.6 15.6 10.8 15.6 14 17.5C17.2 19.4 20.4 19.4 23.5 17.5" stroke="#16698E" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M7 21.8C9.4 20.4 11.7 20.4 14 21.8C16.3 23.2 18.6 23.2 21 21.8" stroke="#C85A32" stroke-width="1.7" stroke-linecap="round"/>',
  '</svg>',
  '</span>'
].join('');

const HERO_ARCH_SVG = [
  '<svg class="med-hero-motif" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
  '<path d="M46 196V98C46 62.6538 74.6538 34 110 34C145.346 34 174 62.6538 174 98V196" stroke="#D99426" stroke-opacity="0.24" stroke-width="1.5"/>',
  '<path d="M62 196V100C62 73.4903 83.4903 52 110 52C136.51 52 158 73.4903 158 100V196" stroke="#16698E" stroke-opacity="0.16" stroke-width="1.2"/>',
  '<circle cx="110" cy="102" r="24" fill="#E39D2E" fill-opacity="0.18"/>',
  '<circle cx="110" cy="102" r="15" fill="#E39D2E" fill-opacity="0.28"/>',
  '<path d="M54 142C73 132 91 132 110 142C129 152 147 152 166 142" stroke="#16698E" stroke-opacity="0.34" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M66 158C81 150 95 150 110 158C125 166 139 166 154 158" stroke="#C85A32" stroke-opacity="0.30" stroke-width="1.8" stroke-linecap="round"/>',
  '<line x1="34" y1="196" x2="186" y2="196" stroke="#C8B79E" stroke-opacity="0.45" stroke-width="1.2"/>',
  '</svg>'
].join('');

function collectCategories(urlFor) {
  const categories = hexo.locals.get('categories');
  const catMap = new Map();
  if (categories && typeof categories.forEach === 'function') {
    categories.forEach(cat => {
      if (cat && cat.name && cat.length > 0) {
        catMap.set(cat.name.trim().toLowerCase(), {
          href: urlFor(cat.path),
          count: cat.length,
          name: cat.name.trim()
        });
      }
    });
  }
  return catMap;
}

hexo.extend.filter.register('after_render:html', function(str, data) {
  if (!str || typeof str !== 'string') return str;

  const urlFor = hexo.extend.helper.get('url_for').bind(hexo);

  // 1. Add minimalist Mediterranean sun-and-wave mark to the top brand link
  if (!str.includes('med-brand-mark')) {
    str = str.replace(
      /(<a[^>]*class="brand"[^>]*>\s*)/,
      `$1${BRAND_MARK_SVG}`
    );
  }

  // 2. Tag category links with data-realm attributes for subtle Mediterranean palette accents
  str = str.replace(
    /<a([^>]*href="[^"]*\/categories\/[^"]*"[^>]*)><span itemprop="name">([^<]+)<\/span><\/a>/g,
    (match, attrs, catName) => {
      const clean = catName.trim().toLowerCase();
      return `<a${attrs} data-realm="${clean}" class="med-cat-pill"><span itemprop="name">${catName}</span></a>`;
    }
  );

  // 3. Inject sunlit Mediterranean editorial masthead on page 1 of the homepage
  const isHomeFirstPage =
    str.includes('class="main-inner index posts-expand"') &&
    (!data || !data.page || !data.page.current || data.page.current === 1) &&
    !str.includes('class="med-hero"');

  if (isHomeFirstPage) {
    const catMap = collectCategories(urlFor);
    const fallbackCategoriesHref = urlFor('/categories/');
    const realmPills = REALMS.map(realm => {
      const found = catMap.get(realm.key);
      const href = found ? found.href : `${fallbackCategoriesHref}#realm-${realm.key}`;
      return [
        `<a class="med-realm-pill" data-realm="${realm.key}" href="${href}">`,
        '<span class="med-realm-dot" aria-hidden="true"></span>',
        `<span class="med-realm-name">${realm.label}</span>`,
        '</a>'
      ].join('');
    }).join('');

    const heroHtml = [
      '<section class="med-hero" aria-label="Introduction">',
      HERO_ARCH_SVG,
      '<div class="med-hero-content">',
      '<p class="med-hero-eyebrow"><span class="med-sun-dot" aria-hidden="true"></span>Sunlit Notebook</p>',
      '<h2 class="med-hero-title">Flashes of thought, gathered in the open air.</h2>',
      '<p class="med-hero-lead">Short essays, sudden intuitions, and quiet inquiries roaming across literature, philosophy, science, and technology.</p>',
      `<div class="med-realms" role="navigation" aria-label="Fields of inquiry">${realmPills}</div>`,
      '</div>',
      '</section>',
      '<div class="med-stream-header"><span>Journal Entries</span><span class="med-stream-rule" aria-hidden="true"></span></div>'
    ].join('');

    str = str.replace(
      /(<div class="main-inner index posts-expand">)/,
      `$1\n${heroHtml}`
    );
  }

  // 4. Enrich the Categories page with the Four Horizons overview grid
  if (str.includes('class="category-all-page"') && !str.includes('med-realms-grid')) {
    const catMap = collectCategories(urlFor);
    const cardsHtml = REALMS.map(realm => {
      const found = catMap.get(realm.key);
      const badge = found
        ? `<span class="med-realm-count">${found.count} ${found.count === 1 ? 'essay' : 'essays'}</span>`
        : '<span class="med-realm-count is-upcoming">Upcoming</span>';
      const inner = [
        '<div class="med-realm-card-top">',
        `<span class="med-realm-card-title"><span class="med-realm-dot" aria-hidden="true"></span>${realm.label}</span>`,
        badge,
        '</div>',
        `<p class="med-realm-card-blurb">${realm.blurb}</p>`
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
