(() => {
  const site = window.ML_SITE;
  if (!site) return;

  const ALL = "Все";
  const priceMap = new Map(site.priceList.map((item) => [item.key, item]));
  const groups = site.priceGroupOrder || [...new Set(site.priceList.map((item) => item.group))];

  const state = {
    selected: [],
    category: ALL,
    serviceHover: null,
    serviceOpenDesktop: null,
    serviceOpenTouch: null,
    form: { name: "", phone: "", car: "", consent: false },
    formTried: false,
    formSending: false,
    formDone: false,
    formSentRemote: false,
    reviewOpen: {},
    mapUnlocked: false,
    baTouched: {},
    priceGroupOpen: {},
  };

  const ICONS = {
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "arrow-left": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "chevrons-left-right": '<path d="m9 7-5 5 5 5"/><path d="m15 7 5 5-5 5"/>',
    "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "map-pin": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    "shield-check": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.904l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  };

  function icon(name, className = "size-4", extra = "") {
    const fill = extra.includes("fill-") || extra.includes("fill=") ? 'fill="currentColor"' : 'fill="none"';
    return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ${fill} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  function brandMark(sizeClass = "brand-mark") {
    const src = site.brand.logoMark || "./brand/logo-flat-v9-mark.webp";
    const fallback = site.brand.logoMarkPng || "./brand/logo-flat-v9-mark.png";
    return `<picture>
      <source type="image/webp" srcset="${esc(src)}">
      <img class="${sizeClass}" src="${esc(fallback)}" width="59" height="40" alt="${esc(site.brand.name)} — детейлинг">
    </picture>`;
  }

  function brandMonogramLetters(className = "brand-monogram") {
    const letters = site.brand.monogramLetters || ["M", "L"];
    const inner = letters
      .map(
        (ch) =>
          `<span class="brand-monogram__letter brand-monogram__letter--${esc(String(ch).toLowerCase())}">${esc(ch)}</span>`
      )
      .join("");
    return `<span class="${className}" aria-hidden="true">${inner}</span>`;
  }

  function assetUrl(rel) {
    return new URL(rel, document.baseURI).href;
  }

  function cssUrl(rel) {
    return `url("${assetUrl(rel)}")`;
  }

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatPrice(n) {
    return `${n.toLocaleString("ru-RU").replace(/\s/g, "\u00a0")}\u00a0₽`;
  }

  function selectedItems() {
    return state.selected.map((key) => priceMap.get(key)).filter(Boolean);
  }

  function booking() {
    const items = selectedItems();
    return {
      items,
      total: items.reduce((sum, item) => sum + (item.price ?? 0), 0),
      hasOnRequest: items.some((item) => item.price === undefined || item.price === null),
      isSelected: (key) => state.selected.includes(key),
    };
  }

  function priceGroupLabel(group) {
    const map = site.priceGroupLabels || {};
    return map[group] || group;
  }

  function itemPriceLabel(item) {
    if (item.price === undefined || item.price === null) return "по запросу";
    return `от ${formatPrice(item.price)}`;
  }

  function totalNoteText() {
    const note = site.sections.request.totalNote || "";
    const extra = booking().hasOnRequest ? "; позиции «по запросу» мастер оценит на осмотре" : "";
    return `* ${note}${extra}`;
  }

  function toggleItem(key) {
    if (!priceMap.has(key)) return;
    const i = state.selected.indexOf(key);
    if (i >= 0) state.selected.splice(i, 1);
    else state.selected.push(key);
    refreshBooking();
    refreshServicesChrome();
  }

  function removeItem(key) {
    state.selected = state.selected.filter((k) => k !== key);
    refreshBooking();
    refreshServicesChrome();
  }

  function clearItems() {
    state.selected = [];
    refreshBooking();
    refreshServicesChrome();
  }

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function isTouch() { return false; }
  function isTouch() { return false; }
  function isTouch() { return false; }

  function isSplit() {
    return window.matchMedia("(min-width: 900px)").matches && !isTouch();
  }

  function applyTheme() {
    const root = document.documentElement;
    const t = site.theme;
    root.style.setProperty("--color-amber", t.accent);
    root.style.setProperty("--color-amber-light", t.accentLight);
    root.style.setProperty("--color-amber-deep", t.accentDeep);
    root.style.setProperty("--color-obsidian", t.background);
    root.style.setProperty("--color-graphite", t.surface);
    root.style.setProperty("--font-display", site.fonts.display);
    root.style.setProperty("--font-sans", site.fonts.sans);
  }

  function btn({ variant = "primary", arrow = false, href, className = "", attrs = "", children, type = "button" }) {
    const cls = `btn btn-${variant} ${className}`.trim();
    const inner = `<span class="relative inline-flex items-center gap-2">${children}</span>${
      arrow && variant !== "icon" ? icon("arrow-right", "btn-arrow relative size-4") : ""
    }`;
    if (href) return `<a class="${cls}" href="${esc(href)}" ${attrs}>${inner}</a>`;
    return `<button type="${type}" class="${cls}" ${attrs}>${inner}</button>`;
  }

  function picture({ src, srcSmall, alt, width, height, className = "", imgClass = "", decorative = false, eager = false }) {
    const altAttr = decorative ? 'alt=""' : `alt="${esc(alt || "")}"`;
    const source = srcSmall ? `<source media="(max-width: 767px)" srcset="${esc(srcSmall)}">` : "";
    return `<picture class="${className}">
      ${source}
      <img src="${esc(src)}" ${altAttr} width="${width}" height="${height}" loading="${eager ? "eager" : "lazy"}" decoding="${eager ? "sync" : "async"}" class="block h-full w-full object-cover ${imgClass}" draggable="false">
    </picture>`;
  }

  function heading({ eyebrow, title, lead, id, className = "", leadClass = "mt-5" }) {
    return `<header class="max-w-3xl ${className}">
      ${eyebrow ? `<p class="eyebrow mb-4">${esc(eyebrow)}</p>` : ""}
      <h2 id="${id}" class="display text-[clamp(24px,3.6vw,46px)] font-semibold text-ink">${esc(title)}</h2>
      ${lead ? `<p class="${leadClass} text-base leading-relaxed text-chrome md:text-lg">${esc(lead)}</p>` : ""}
    </header>`;
  }

  function backdrop(name, strength, position = "center") {
    return `<div aria-hidden="true" class="section-backdrop" style="--backdrop-image:${cssUrl(`./images/backdrops/${name}.webp`)};--backdrop-strength:${strength};--backdrop-position:${position}"></div>`;
  }

  function stripTrack(items) {
    return `<div aria-hidden="true" class="flex shrink-0 items-center">${items
      .map((word) => `<span class="strip-word">${esc(word)}</span><span class="strip-sep">✦</span>`)
      .join("")}</div>`;
  }

  function textStrip(items, tone = "dark") {
    const unique = [...new Set(items)].join(", ");
    const motion = reducedMotion() ? "" : "animate-marquee-left";
    const copy = reducedMotion() ? stripTrack(items) : `${stripTrack(items)}${stripTrack(items)}`;
    return `<div data-tone="${tone}" class="text-strip">
      <p class="sr-only">${esc(unique)}</p>
      <div class="flex w-max ${motion}" style="--marquee-duration:40s">${copy}</div>
    </div>`;
  }

  function worksItems() {
    return [...(site.worksRow1 || []), ...(site.worksRow2 || [])].filter((card) => card && card.src);
  }

  function workLabel(card) {
    const badge = String(card.badge || "").trim();
    return badge || "Работа студии";
  }

  function workCard(card, index) {
    const label = workLabel(card);
    const thumb = card.srcSmall || card.src;
    return `<li class="works-grid__item">
      <button type="button" class="work-card" data-work-index="${index}" aria-haspopup="dialog" aria-label="Открыть фото: ${esc(label)}">
        <img class="work-card-img" src="${esc(thumb)}" alt="" width="${Number(card.width) || 800}" height="${Number(card.height) || 800}" loading="lazy" decoding="async" draggable="false">
        <span class="work-card__shade" aria-hidden="true"></span>
        <span class="work-badge">${esc(label)}</span>
        <span class="work-card__open" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M21 3 14 10"/><path d="M9 21H3v-6"/><path d="m3 21 7-7"/></svg>
        </span>
      </button>
    </li>`;
  }

  function worksLightbox() {
    return `<div id="works-lightbox" class="works-lightbox" hidden>
      <div class="works-lightbox__dialog" role="dialog" aria-modal="true" aria-labelledby="works-lightbox-title">
        <div class="works-lightbox__stage">
          <button type="button" class="works-lightbox__nav works-lightbox__nav--prev" data-works-prev aria-label="Предыдущее фото">${icon("chevron-left", "size-5")}</button>
          <figure class="works-lightbox__figure">
            <img class="works-lightbox__img" alt="" width="1280" height="800" decoding="async" draggable="false">
            <button type="button" class="works-lightbox__close" data-works-close aria-label="Закрыть просмотр">${icon("x", "size-5")}</button>
            <p class="works-lightbox__loading" hidden>Загрузка фото…</p>
            <p class="works-lightbox__fallback" hidden>Не удалось открыть фото.</p>
          </figure>
          <button type="button" class="works-lightbox__nav works-lightbox__nav--next" data-works-next aria-label="Следующее фото">${icon("chevron-right", "size-5")}</button>
        </div>
        <div class="works-lightbox__caption">
          <p id="works-lightbox-title" class="works-lightbox__title"></p>
          <p class="works-lightbox__count"></p>
          <p class="works-lightbox__job"></p>
        </div>
        <p class="works-lightbox__hint">Стрелки листают фото, Esc закрывает</p>
        <p id="works-lightbox-status" class="sr-only" aria-live="polite"></p>
      </div>
    </div>`;
  }

  function renderWorks() {
    const cards = worksItems();
    const meta = site.sections.works || {};
    const note =
      meta.note ||
      "Пары «до и после» для этих фото не размечены — в галерее только готовые снимки. Вид работ на карточках не указан.";
    const gallery = cards.length
      ? `<ul class="works-grid">${cards.map((card, index) => workCard(card, index)).join("")}</ul>`
      : `<p class="works-empty" role="status">Фото работ пока не добавлены.</p>`;
    const count = cards.length ? `<span class="works-note__count">${cards.length} фото</span>` : "";
    return `<section id="works" aria-labelledby="works-title" class="section pt-[clamp(56px,7vw,96px)]">
      <div class="container-x">
        ${heading({ eyebrow: meta.eyebrow, title: meta.title, lead: meta.lead, id: "works-title" })}
        <p class="works-note">${count}${esc(note)}</p>
        ${gallery}
      </div>
      ${worksLightbox()}
    </section>`;
  }

  function heroCSSVars() {
    const { narrow: n, wide: w } = site.hero;
    const words = site.brand.heroWords;
    const fit = n.width / n.height >= 0.9;
    const style = [
      `--ar-n:${n.width / n.height}`,
      `--fx-n:${n.focusX}`,
      `--fy-n:${n.focusY}`,
      `--ty-n:${n.textTop}`,
      `--fs-n:${n.textSize}`,
      `--ar-w:${w.width / w.height}`,
      `--fx-w:${w.focusX}`,
      `--fy-w:${w.focusY}`,
      `--ty-w:${w.textTop}`,
      `--fs-w:${w.textSize}`,
      `--chars-line:${words.join(" ").length}`,
      `--chars-word:${Math.max(...words.map((wrd) => wrd.length))}`,
      `--lines:${words.length}`,
      n.carTop != null ? `--ct-n:${n.carTop}` : null,
      `--fill:${cssUrl(n.bg)}`,
    ]
      .filter(Boolean)
      .join(";");
    return { style, fit };
  }

  function renderHero() {
    const { narrow: n, wide: w } = site.hero;
    const { style, fit } = heroCSSVars();
    const letters = Array.isArray(site.brand.nameLetters)
      ? site.brand.nameLetters
      : String(site.brand.short || site.brand.name || "ML").split("");
    const heroLetters = letters
      .map((ch) => `<span class="hero-brand-letter">${esc(ch)}</span>`)
      .join("");
    const wordmark = site.brand.heroWordmark || "DETAILING";
    const hasCarLayer = Boolean(n.car && w.car);
    const wideBg = `(min-width: 2000px), (min-width: 1300px) and (min-resolution: 1.5dppx)`;
    const carLayer = hasCarLayer
      ? `<picture>
          <source media="${wideBg}" srcset="${esc(w.car4k || w.car)}">
          <source media="(min-width: 768px)" srcset="${esc(w.car)}">
          <img src="${esc(n.car)}" alt="${esc(n.alt)}" width="${n.width}" height="${n.height}" loading="eager" decoding="sync" class="hero-layer hero-car">
        </picture>`
      : "";
    return `<section id="hero" aria-labelledby="hero-title" class="hero relative overflow-hidden bg-obsidian" data-cutout="${hasCarLayer ? "true" : "false"}" data-fit="${fit}" style="${style}">
      <div aria-hidden="true" class="hero-fill"></div>
      <div class="hero-frame">
        <picture>
          <source media="${wideBg}" srcset="${esc(w.bg4k || w.bg)}">
          <source media="(min-width: 768px)" srcset="${esc(w.bg)}">
          <img src="${esc(n.bg)}" alt="${esc(n.alt || "")}" aria-hidden="${n.alt ? "false" : "true"}" width="${n.width}" height="${n.height}" loading="eager" decoding="sync" class="hero-layer">
        </picture>
        ${carLayer}
      </div>
      <div class="hero-brand">
        <h1 id="hero-title" class="sr-only">ML Detailing</h1>
        <div class="hero-lockup" aria-hidden="true">
          <div class="hero-brand-lockup brand-lockup">${heroLetters}</div>
          <p class="hero-wordmark">${esc(wordmark)}</p>
        </div>
        <p class="hero-kicker">${esc(site.brand.kicker)}</p>
      </div>
      <div aria-hidden="true" class="hero-fade"></div>
      <a href="#works" data-smooth-scroll aria-label="Прокрутить к работам" class="hero-scroll-arrow absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        ${icon("chevron-down", "size-6")}
      </a>
    </section>`;
  }

  function renderHeaderContacts() {
    const contacts = site.contacts || {};
    const phone = contacts.phone || "";
    const tel = phone.replace(/[^\d+]/g, "");
    const schedule = `${contacts.schedule || ""}${contacts.scheduleNote || ""}`.trim();
    const vk = site.social && site.social.vk;
    const phoneLink = phone
      ? `<a class="header-mobile-phone" href="tel:${esc(tel)}">${icon("phone", "size-4")}<span><span class="header-mobile-phone-label">Позвонить</span><span class="header-mobile-phone-num">${esc(phone)}</span></span></a>`
      : "";
    const hours = schedule
      ? `<p class="header-mobile-hours">${icon("clock", "size-4")}<span>${esc(schedule)}</span></p>`
      : "";
    const vkLink =
      vk && vk.url
        ? `<a class="header-mobile-vk" href="${esc(vk.url)}" target="_blank" rel="noopener noreferrer">${esc(vk.title || "ВКонтакте")}</a>`
        : "";
    if (!phoneLink && !hours && !vkLink) return "";
    return `<div class="header-mobile-contacts">${phoneLink}${hours}${vkLink}</div>`;
  }

  function renderHeader() {
    const links = site.nav
      .map(
        (item) =>
          `<li><a href="${esc(item.href)}" class="header-nav-link">${esc(item.label)}</a></li>`
      )
      .join("");
    const mobileLinks = site.nav
      .map(
        (item) =>
          `<li><a href="${esc(item.href)}" class="header-mobile-link">${esc(item.label)}</a></li>`
      )
      .join("");
    return `<header id="site-header">
      <button type="button" class="header-menu-backdrop" tabindex="-1" aria-hidden="true"></button>
      <div class="container-x header-inner">
        <div class="glass header-bar flex items-center justify-between gap-3 rounded-full py-2 pl-3 pr-2 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)]">
          <a href="#hero" class="brand-lockup brand-lockup--monogram" aria-label="${esc(site.brand.name)} Detailing — на главную">
            ${brandMonogramLetters()}
            <span class="header-brand-aside">Detailing</span>
          </a>
          <nav aria-label="Разделы" class="header-nav hidden lg:block">
            <ul class="m-0 flex list-none gap-1 p-0">${links}</ul>
          </nav>
          <div class="header-actions">
            ${btn({ variant: "primary", href: "#request", className: "header-cta !min-h-11 !px-5 !text-[13px]", children: "Записаться" })}
            <button type="button" class="header-menu-btn lg:hidden" id="header-menu-btn" aria-expanded="false" aria-controls="header-nav-mobile" aria-label="Открыть меню">
              ${icon("menu", "size-5 header-menu-icon")}
              ${icon("x", "size-5 header-menu-close")}
            </button>
          </div>
        </div>
        <nav id="header-nav-mobile" class="header-mobile-nav lg:hidden" aria-label="Разделы" hidden>
          <ul class="m-0 list-none p-0">${mobileLinks}</ul>
          ${renderHeaderContacts()}
        </nav>
      </div>
    </header>`;
  }

  function formatStat(value, decimals = 0) {
    return value.toFixed(decimals);
  }

  function aboutPlaceholder(value) {
    return `<span class="about-placeholder">${esc(value)}</span>`;
  }

  function aboutMapLocked() {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const noHover = window.matchMedia("(hover: none)").matches;
    return coarse && noHover && !state.mapUnlocked;
  }

  function renderAboutStatCards() {
    return site.stats
      .map((stat) => {
        const suffix = stat.suffix ?? "";
        const parts = suffix.split("★");
        const star =
          parts[1] !== undefined ? `<span class="about-stat-star" aria-hidden="true">★${esc(parts[1])}</span>` : "";
        return `<li class="about-stat">
          <p class="about-stat-value display">
            <span class="sr-only">${formatStat(stat.value, stat.decimals ?? 0)}${suffix}</span>
            <span aria-hidden="true"><span data-stat="${esc(stat.key)}" data-value="${stat.value}" data-decimals="${stat.decimals ?? 0}">${formatStat(0, stat.decimals ?? 0)}</span>${esc(parts[0])}${star}</span>
          </p>
          <p class="about-stat-label">${esc(stat.label)}</p>
          <p class="sr-only">${esc(stat.description)}</p>
        </li>`;
      })
      .join("");
  }

  function renderAboutIntro() {
    const about = site.about || {};
    const legalName = (site.legal && site.legal.legalName) || "";
    const legalLine = legalName.trim()
      ? `<p class="about-legal">${legalName.includes("[") ? aboutPlaceholder(legalName) : esc(legalName)}</p>`
      : "";
    return `<div class="about-intro-copy">
      <p class="eyebrow mb-4">О нас</p>
      <h2 id="about-title" class="display text-[clamp(24px,3.6vw,46px)] font-semibold text-ink">${esc(about.brandTitle)}</h2>
      <h3 class="about-kicker">${esc(about.whoTitle || "Кто мы")}</h3>
      <p class="about-lead">${esc(about.text)}</p>
      ${legalLine}
    </div>`;
  }

  function renderAboutApproach() {
    const about = site.about || {};
    const items = about.approach || [];
    if (!items.length) return "";
    const list = items
      .map(
        (item) => `<li class="about-approach-item">
          <span class="about-approach-icon" aria-hidden="true">${icon(item.icon || "check", "size-4")}</span>
          <span class="about-approach-copy">
            <span class="about-approach-title">${esc(item.title)}</span>
            <span class="about-approach-text">${esc(item.text)}</span>
          </span>
        </li>`
      )
      .join("");
    return `<div class="about-block">
      <h3 class="about-kicker">${esc(about.approachTitle || "Подход")}</h3>
      <ul class="about-approach">${list}</ul>
    </div>`;
  }

  function renderAboutGaps() {
    const about = site.about || {};
    const gaps = (about.gaps || []).filter((item) => item && String(item.value || "").includes("["));
    if (!gaps.length) return "";
    const list = gaps
      .map(
        (item) =>
          `<li><span class="about-gap-label">${esc(item.label)}</span> ${aboutPlaceholder(item.value)}</li>`
      )
      .join("");
    return `<div class="about-gaps">
      <p class="about-gaps-title">${esc(about.gapsTitle || "Пока не заполнено")}</p>
      ${about.gapsLead ? `<p class="about-gaps-lead">${esc(about.gapsLead)}</p>` : ""}
      <ul>${list}</ul>
    </div>`;
  }

  function renderAboutMapBlock() {
    const c = site.contacts;
    const vk = site.social && site.social.vk;
    const mapLabel = c.yandexOrgUrl.includes("yandex") ? "Открыть в Яндекс Картах" : "Открыть на карте";
    const tel = c.phone.replace(/[^\d+]/g, "");
    const maximPhone = (c.maximPhone || "").trim();
    const maximTel = maximPhone.replace(/[^\d+]/g, "");
    const maximName = (c.maximName || "Максим").trim() || "Максим";
    const maximRow = maximPhone
      ? `<li class="about-contact about-contact--maxim">
          ${icon("phone", "about-contact-icon")}
          <span>${esc(maximName)}: <a href="tel:${esc(maximTel)}">${esc(maximPhone)}</a></span>
        </li>`
      : "";
    const overlay = aboutMapLocked()
      ? `<button type="button" data-unlock-map class="about-map-lock"><span class="glass rounded-full px-4 py-2 text-sm text-ink">Нажмите, чтобы двигать карту</span></button>`
      : "";
    const vkBtn =
      vk && vk.url
        ? btn({
            variant: "glass",
            href: vk.url,
            className: "about-map-btn",
            attrs: 'target="_blank" rel="noopener noreferrer me"',
            children: "Открыть в ВКонтакте",
          })
        : "";
    return `<div class="about-intro-aside">
      <div class="map-frame about-map about-map--intro relative w-full min-w-0 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-graphite">
        <iframe src="${esc(c.yandexWidgetUrl)}" title="${esc(site.brand.name)} на картах" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen class="absolute inset-0 h-full w-full border-0"></iframe>
        ${overlay}
        <div class="glass pointer-events-none absolute left-4 top-4 z-[2] flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink">
          <span class="size-2 rounded-full bg-amber" aria-hidden="true"></span>${esc(c.studioName)}
        </div>
      </div>
      <ul class="about-contacts" aria-label="${esc(site.sections.location.title)}">
        <li class="about-contact">
          ${icon("map-pin", "about-contact-icon")}
          <span>${esc(c.address)}</span>
        </li>
        <li class="about-contact">
          ${icon("clock", "about-contact-icon")}
          <span>${esc(c.schedule)}${esc(c.scheduleNote)}</span>
        </li>
        <li class="about-contact">
          ${icon("phone", "about-contact-icon")}
          <a href="tel:${esc(tel)}">${esc(c.phone)}</a>
        </li>
        ${maximRow}
      </ul>
      <div class="about-map-actions">
        ${btn({ arrow: true, href: "#request", className: "about-map-btn about-map-btn--book", children: "Записаться" })}
        <div class="about-map-actions-secondary">
          ${btn({ variant: "glass", href: c.yandexOrgUrl, className: "about-map-btn", attrs: 'target="_blank" rel="noopener noreferrer"', children: mapLabel })}
          ${vkBtn}
        </div>
      </div>
    </div>`;
  }

  function renderAboutStudioAside() {
    const about = site.about || {};
    return `<aside id="about" class="faq-studio-aside min-w-0" aria-labelledby="about-title">
      ${renderAboutIntro()}
      ${renderAboutApproach()}
      <div class="about-block">
        <h3 class="about-kicker">${esc(about.advantagesTitle || "Преимущества")}</h3>
        <ul id="about-stats" class="about-stats-grid">${renderAboutStatCards()}</ul>
        ${about.advantagesNote ? `<p class="about-note">${esc(about.advantagesNote)}</p>` : ""}
      </div>
      <div class="about-block faq-studio-map-wrap">
        <h3 class="about-kicker">${esc(about.contactsTitle || "Контакты")}</h3>
        ${renderAboutMapBlock()}
      </div>
      ${renderAboutGaps()}
    </aside>`;
  }

  function renderFaq() {
    const items = site.faq || [];
    if (!items.length) return "";
    const list = items
      .map(
        (item) => `<li class="faq-item">
          <details class="faq-details glass rounded-2xl">
            <summary class="faq-summary flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5">
              <span class="text-base font-semibold text-ink sm:text-lg">${esc(item.question)}</span>
              <span class="faq-chevron shrink-0 text-amber" aria-hidden="true">${icon("chevron-down", "size-5")}</span>
            </summary>
            <div class="faq-answer-reveal">
              <div class="faq-answer border-t border-white/10 px-5 pb-5 pt-4 text-left text-base leading-relaxed text-chrome sm:px-6 sm:pb-6 md:text-lg">
                <p class="m-0">${esc(item.answer)}</p>
              </div>
            </div>
          </details>
        </li>`
      )
      .join("");
    const sect = site.sections.faq || {};
    return `<section id="faq" aria-labelledby="faq-title" class="section isolate">
      ${backdrop("hex-ceiling", 0.85, "center top")}
      <div class="container-x">
        <div class="faq-about-pair text-left">
          <div class="faq-main min-w-0">
            <div class="faq-intro">
              ${heading({
                ...sect,
                id: "faq-title",
                className: "w-full max-w-none",
                leadClass: "mt-4 sm:mt-5",
              })}
            </div>
            <ul class="faq-list m-0 min-w-0 list-none p-0">${list}</ul>
          </div>
          ${renderAboutStudioAside()}
        </div>
      </div>
    </section>`;
  }


  function svcPrice(price) {
    return `<span class="svc-price ${price ? "" : "svc-price--none"}">${esc(price ?? "по запросу")}</span>`;
  }

  function svcCanBook(svc) {
    return !!(svc.priceItem && priceMap.has(svc.priceItem));
  }

  function renderServiceDesktop(svc, index) {
    const b = booking();
    const canBook = svcCanBook(svc);
    const selected = canBook && b.isSelected(svc.priceItem);
    const open = state.serviceOpenDesktop === svc.key;
    const highlighted = state.serviceHover === index || open;
    return `<li class="svc-item svc-item--row" data-key="${esc(svc.key)}" data-active="${highlighted}" data-open="${open}">
      <button type="button" class="svc-row" aria-expanded="${open}" data-toggle-service="${esc(svc.key)}">
        <span class="svc-row-body">
          <span class="svc-row-text">
            <span class="svc-title display">${esc(svc.title)}</span>
            <span class="svc-desc ${open ? "" : "svc-desc--clamp"}">${esc(svc.description)}</span>
          </span>
          <span class="svc-row-side">
            ${svcPrice(svc.price)}
            ${
              canBook
                ? `<span class="svc-pill" data-selected="${selected}" aria-hidden="true">${selected ? icon("check", "size-4") : icon("plus", "size-4")}${selected ? "В заявке" : "В заявку"}</span>`
                : ""
            }
            ${icon("chevron-down", "svc-chevron size-5")}
          </span>
        </span>
      </button>
      <div class="svc-acc-panel svc-row-panel" data-open="${open}">
        <div class="svc-acc-clip">
          <div class="svc-row-actions">
            ${
              canBook
                ? `<button type="button" class="svc-act svc-act--main" aria-pressed="${selected}" data-toggle-item="${esc(svc.priceItem)}">${selected ? icon("check", "size-4") : icon("plus", "size-4")}${selected ? "В заявке — убрать" : "Добавить в заявку"}</button>`
                : ""
            }
            <a href="#request" class="svc-act${canBook ? "" : " svc-act--main"}">Смотреть цены</a>
          </div>
        </div>
      </div>
    </li>`;
  }

  function renderServiceTouch(svc) {
    const b = booking();
    const canBook = svcCanBook(svc);
    const selected = canBook && b.isSelected(svc.priceItem);
    const open = state.serviceOpenTouch === svc.key;
    return `<li class="svc-item" data-key="${esc(svc.key)}">
      <button type="button" class="svc-acc-head" data-open="${open}" aria-expanded="${open}" data-toggle-service="${esc(svc.key)}">
        <span class="svc-title display">${esc(svc.title)}</span>
        <span class="svc-acc-side">${svcPrice(svc.price)}${icon("chevron-down", "svc-chevron size-5")}</span>
      </button>
      <div class="svc-acc-panel" data-open="${open}">
        <div class="svc-acc-clip">
          <div class="svc-acc-body">
            ${picture({ ...svc.image, decorative: true, className: "svc-acc-photo" })}
            <p class="svc-desc">${esc(svc.description)}</p>
            ${
              canBook
                ? btn({
                    variant: selected ? "glass" : "primary",
                    className: "svc-acc-btn",
                    attrs: `aria-pressed="${selected}" data-toggle-item="${esc(svc.priceItem)}"`,
                    children: `${selected ? icon("check", "size-4") : icon("plus", "size-4")}${selected ? "В заявке — убрать" : "Добавить в заявку"}`,
                  })
                : btn({
                    variant: "glass",
                    className: "svc-acc-btn",
                    href: "#request",
                    children: "Смотреть цены",
                  })
            }
          </div>
        </div>
      </div>
    </li>`;
  }

  function activeServiceIndex() {
    if (state.serviceHover != null) return state.serviceHover;
    const openIdx = site.services.findIndex((s) => s.key === state.serviceOpenDesktop);
    return openIdx >= 0 ? openIdx : 0;
  }

  function servicesFootHtml() {
    const b = booking();
    const split = isSplit();
    return b.items.length > 0
      ? `<p class="text-sm text-chrome">Услуги добавлены в заявку</p>${btn({ variant: "primary", arrow: true, attrs: "data-go-form", children: "Перейти к заявке" })}`
      : `<p class="text-sm text-chrome">${esc(split ? site.sections.services.hintDesktop : site.sections.services.hintTouch)}</p>${btn({ variant: "glass", href: "#request", children: "Смотреть цены" })}`;
  }

  function renderServices() {
    const split = isSplit();
    const active = site.services[activeServiceIndex()] || site.services[0];
    const list = split
      ? site.services.map((s, i) => renderServiceDesktop(s, i)).join("")
      : site.services.map((s) => renderServiceTouch(s)).join("");
    const foot = servicesFootHtml();
    const comparePair = site.beforeAfter[0];
    const frame =
      split && comparePair
        ? `<div class="svc-frame svc-frame--compare">
            ${renderBaCompare(comparePair, { cardClass: "ba-card svc-ba-card", eager: true })}
            <div class="svc-caption glass">
              <span class="svc-caption-title display">${esc(active.title)}</span>
              ${active.price ? `<span class="svc-caption-price">${esc(active.price)}</span>` : ""}
            </div>
          </div>`
        : "";
    return `<section id="services" aria-labelledby="services-title" class="section isolate">
      ${backdrop("box-corridor", 0.7)}
      <div class="container-x">
        ${heading({ ...site.sections.services, id: "services-title" })}
        <div class="svc-layout ${split ? "svc-layout--split" : ""}" id="svc-layout">
          <div class="svc-main">
            <ul class="svc-list" id="svc-list">${list}</ul>
            <div class="svc-foot" id="svc-foot">${foot}</div>
          </div>
          ${frame}
        </div>
      </div>
    </section>`;
  }

  function clampPos(v) {
    return Math.min(100, Math.max(0, v));
  }

  function renderBaCompare(pair, { cardClass = "ba-card", eager = false } = {}) {
    const touch = isTouch();
    const start = touch ? 50 : 0;
    const load = eager
      ? 'loading="eager" fetchpriority="high" decoding="sync"'
      : 'loading="lazy" decoding="async"';
    return `<figure class="${cardClass}" data-ba="${esc(pair.key)}">
      <div class="ba-frame" data-touch="${touch}" style="aspect-ratio: ${pair.before.width} / ${pair.before.height}; --pos:${start}%">
        <img src="${esc(pair.before.src)}" alt="${esc(pair.before.alt)}" width="${pair.before.width}" height="${pair.before.height}" ${load} draggable="false" class="ba-img">
        <img src="${esc(pair.after.src)}" alt="${esc(pair.after.alt)}" width="${pair.after.width}" height="${pair.after.height}" ${load} draggable="false" class="ba-img ba-after">
        <span class="ba-tag ba-tag-after" aria-hidden="true">После</span>
        <span class="ba-tag ba-tag-before" aria-hidden="true">До</span>
        <div class="ba-line" aria-hidden="true"></div>
        ${touch ? `<span class="ba-hint" aria-hidden="true">${icon("chevrons-left-right", "size-3.5")} Тяните</span>` : ""}
        <div class="ba-handle" role="slider" tabindex="0" aria-label="Сравнение до и после: ${esc(pair.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${start}" aria-valuetext="После: ${start}%" data-ba-handle="${esc(pair.key)}">${icon("chevrons-left-right", "size-4")}</div>
      </div>
    </figure>`;
  }

  function stars(count, label, className = "size-4") {
    return `<span class="flex gap-0.5" role="img" aria-label="${esc(label)}">${Array.from({ length: count }, () => icon("star", `${className} fill-amber text-amber`, "fill-amber")).join("")}</span>`;
  }

  function reviewQuote(review) {
    let text = String(review.text || "")
      .replace(/\s*\n+\s*/g, " ")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
    const wrapped = text.match(/^[«"“„]\s*([\s\S]*?)\s*[»"”]([.!?…]?)$/);
    if (wrapped) text = `${wrapped[1].trim()}${wrapped[2] || ""}`;
    return `«${text}»`;
  }

  function reviewServiceTheme(text) {
    const t = text.toLowerCase();
    if (/тониров/i.test(t) && /мойк|детейлинг/i.test(t)) return "Мойка и тонировка";
    if (/тониров/i.test(t) && /бронепл[её]нк|обкле/i.test(t)) return "Тонировка и бронеплёнка";
    if (/химчист/i.test(t)) return "Химчистка";
    if (/тониров/i.test(t)) return "Тонировка";
    if (/мойк|детейлинг/i.test(t)) return "Мойка";
    if (/полиров/i.test(t)) return "Полировка";
    return "Детейлинг";
  }

  function yandexReviewsPageUrl() {
    const base = site.contacts?.yandexOrgUrl || "https://yandex.ru/maps/org/ml/13418438493/";
    return `${base.replace(/\/?$/, "/")}reviews/`;
  }

  function reviewYandexUrl(review) {
    const direct = typeof review.yandexReviewUrl === "string" ? review.yandexReviewUrl.trim() : "";
    return direct || yandexReviewsPageUrl();
  }

  function renderReviews() {
    if (!site.reviews.length) return "";
    const s = site.reviewSummary;
    const yandexTarget = ' target="_blank" rel="noopener noreferrer"';
    const cards = site.reviews
      .map((r) => {
        const open = !!state.reviewOpen[r.key];
        const theme = r.serviceTheme || reviewServiceTheme(r.text);
        const yandexUrl = reviewYandexUrl(r);
        return `<li class="review-card glass" data-review="${esc(r.key)}">
          <div class="review-card-top">
            <span aria-hidden="true" class="review-avatar display">${esc(r.initials)}</span>
            <div class="review-card-id">
              <p class="review-author">${esc(r.author)}</p>
              <p class="review-meta">
                <span class="review-theme">${esc(theme)}</span>
                <a class="review-yandex-source" href="${esc(yandexUrl)}"${yandexTarget} aria-label="Открыть отзыв ${esc(r.author)} на Яндекс Картах">${icon("map-pin", "size-3.5")}<span>${esc(r.source)}</span></a>
              </p>
            </div>
            <div class="review-stars">${stars(r.rating, `Оценка ${r.rating} из 5`, "size-3.5")}</div>
          </div>
          <blockquote class="review-text${open ? "" : " review-text-clamp"}">${esc(reviewQuote(r))}</blockquote>
          <button type="button" class="review-toggle" aria-expanded="${open}" data-toggle-review="${esc(r.key)}">${open ? "Свернуть" : "Читать полностью"}</button>
        </li>`;
      })
      .join("");
    const allReviewsUrl = yandexReviewsPageUrl();
    return `<section id="reviews" aria-labelledby="reviews-title" class="section isolate">
      ${backdrop("box-corridor", 0.7, "center 70%")}
      <div class="container-x">
        <div class="review-head">
          ${heading({ ...site.sections.reviews, id: "reviews-title" })}
          <a class="review-summary glass" href="${esc(allReviewsUrl)}"${yandexTarget} aria-label="Оценка ${esc(s.rating)} из 5, ${esc(s.text)}. Открыть все отзывы на Яндекс Картах">
            <span class="review-summary-score display">${esc(s.rating)}</span>
            ${stars(Math.round(Number(s.rating)), `Оценка ${s.rating} из 5`, "size-5")}
            <span class="review-summary-note">${esc(s.text)}</span>
          </a>
        </div>
        <ul id="review-track" class="review-track md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-3" aria-label="Отзывы клиентов">${cards}</ul>
        <div class="review-nav">
          ${btn({ variant: "icon", className: "review-nav-btn", attrs: 'aria-label="Предыдущие отзывы" data-reviews-dir="-1"', children: icon("chevron-left", "size-5") })}
          <p class="review-progress" id="review-progress" aria-live="polite">1 из ${site.reviews.length}</p>
          ${btn({ variant: "icon", className: "review-nav-btn", attrs: 'aria-label="Следующие отзывы" data-reviews-dir="1"', children: icon("chevron-right", "size-5") })}
        </div>
      </div>
    </section>`;
  }

  function digitsFromPhone(value) {
    const trimmed = value.trim();
    if (trimmed.startsWith("+7")) return trimmed.slice(2).replace(/\D/g, "").slice(0, 10);
    let digits = trimmed.replace(/\D/g, "");
    if (digits.length === 11 && (digits.startsWith("8") || digits.startsWith("7"))) digits = digits.slice(1);
    return digits.slice(0, 10);
  }

  const PHONE_PREFIX = "+7 (";

  function formatPhone(value) {
    const trimmed = value.trim();
    if (["7", "8", "+"].includes(trimmed)) return PHONE_PREFIX;
    const d = digitsFromPhone(value);
    if (!d) return trimmed === PHONE_PREFIX.trim() ? PHONE_PREFIX : "";
    let out = PHONE_PREFIX + d.slice(0, 3);
    if (d.length > 3) out += ") " + d.slice(3, 6);
    if (d.length > 6) out += "-" + d.slice(6, 8);
    if (d.length > 8) out += "-" + d.slice(8, 10);
    return out;
  }

  function maskPhone(prev, next, caret) {
    if (prev === PHONE_PREFIX && next === PHONE_PREFIX + "7") return PHONE_PREFIX;
    if (next.length < prev.length && digitsFromPhone(next) === digitsFromPhone(prev) && next.startsWith("+7")) {
      const y = caret ?? next.length;
      const x = next.slice(2, y).replace(/\D/g, "").length;
      const E = digitsFromPhone(next);
      if (x > 0) return formatPhone(E.slice(0, x - 1) + E.slice(x)) || "";
    }
    return formatPhone(next);
  }

  function validateForm(form) {
    const errors = {};
    if (form.name.trim().length < 2) errors.name = "Укажите имя";
    if (!form.phone.trim()) errors.phone = "Укажите телефон";
    else if (digitsFromPhone(form.phone).length !== 10) errors.phone = "Номер неполный";
    if (!form.consent) errors.consent = "Нужно согласие на обработку персональных данных";
    return errors;
  }

  function renderPriceRow(item, opts = {}) {
    const selected = booking().isSelected(item.key);
    const hideGroup = opts.hideGroup === true;
    const price =
      item.price === undefined
        ? `<span class="req-price req-price-none">по запросу</span>`
        : `<span class="req-price">от<span class="req-amount">${formatPrice(item.price)}</span></span>`;
    return `<button type="button" aria-pressed="${selected}" data-toggle-item="${esc(item.key)}" class="req-row" ${selected ? "data-selected" : ""}>
      <span class="req-check" aria-hidden="true">${icon("check", "size-3.5")}</span>
      <span class="req-text">
        <span class="req-title">${esc(item.title)}</span>
        ${hideGroup ? "" : `<span class="req-tag">${esc(item.group)}</span>`}
        ${item.note ? `<span class="req-note">${esc(item.note)}</span>` : ""}
      </span>
      ${price}
    </button>`;
  }

  function renderPills() {
    return `<div role="group" aria-label="Категории услуг" class="req-pills" id="req-pills">${[ALL, ...groups]
      .map((g) => {
        const label = g === ALL ? ALL : priceGroupLabel(g);
        return `<button type="button" aria-pressed="${state.category === g}" data-category="${esc(g)}" class="req-pill">${esc(label)}</button>`;
      })
      .join("")}</div>`;
  }

  function renderMini() {
    const b = booking();
    const preview = b.items.slice(0, 4);
    const list =
      b.items.length === 0
        ? `<p class="req-mini-empty">Отметьте услуги в прайсе</p>`
        : `<ul class="req-mini-list">${preview.map((i) => `<li>${esc(i.title)}</li>`).join("")}${b.items.length > preview.length ? `<li aria-label="и другие">…</li>` : ""}</ul>`;
    const total =
      b.total > 0
        ? `<span class="req-mini-from">от</span><span class="req-mini-sum">${formatPrice(b.total)}</span>`
        : `<span class="req-mini-sum">—</span>`;
    const countLabel = b.items.length ? `<span class="req-mini-count">${b.items.length}</span>` : "";
    return `<aside aria-label="Смета, кратко" class="req-mini glass lg:hidden" id="req-mini">
      <p class="req-mini-label"><span class="size-1.5 rounded-full bg-amber" aria-hidden="true"></span>Смета${countLabel}</p>
      ${list}
      <div class="req-mini-total" aria-live="polite">${total}</div>
      <button type="button" data-go-form class="req-mini-cta">К заявке${icon("arrow-right", "size-3.5")}</button>
    </aside>`;
  }

  function renderSelectedList() {
    const b = booking();
    if (!b.items.length) {
      return `<p class="mt-5 text-sm leading-relaxed text-chrome">Отметьте услуги <span class="lg:hidden">в списке</span><span class="hidden lg:inline">слева</span> — смета соберётся здесь.</p>`;
    }
    return `<ul class="req-sel mt-5 flex flex-col gap-2.5">${b.items
      .map(
        (item) => `<li class="req-sel-row flex items-center gap-3">
          <span class="min-w-0 flex-1">
            <span class="req-sel-title">${esc(item.title)}</span>
            <span class="req-sel-cat">${esc(priceGroupLabel(item.group))}</span>
          </span>
          <span class="req-sel-price tabular-nums">${esc(itemPriceLabel(item))}</span>
          <button type="button" data-remove-item="${esc(item.key)}" aria-label="Убрать: ${esc(item.title)}" class="req-x">${icon("x", "size-4")}</button>
        </li>`
      )
      .join("")}</ul>`;
  }

  function field(id, key, label, optional, attrs) {
    const errors = state.formTried ? validateForm(state.form) : {};
    const err = errors[key];
    return `<div>
      <label for="${id}" class="mb-2 block text-sm text-chrome">${esc(label)}${optional ? " (необязательно)" : ""}</label>
      <input id="${id}" class="field" value="${esc(state.form[key])}" ${err ? `aria-invalid="true" aria-describedby="${id}-error"` : ""} ${attrs}>
      ${err ? `<p id="${id}-error" class="mt-1.5 text-[13px] text-danger">${esc(err)}</p>` : ""}
    </div>`;
  }

  function renderFormServicesSummary() {
    const b = booking();
    if (!b.items.length) return "";
    return `<div class="req-form-services">
      <p class="req-form-services-label">Выбранные услуги</p>
      <ul class="req-form-services-list">${b.items
        .map(
          (item) =>
            `<li><span class="req-form-services-name">${esc(item.title)}</span><span class="req-form-services-price">${esc(itemPriceLabel(item))}</span></li>`
        )
        .join("")}</ul>
    </div>`;
  }

  function renderForm() {
    const phone = site.contacts.phone;
    const phoneHref = `tel:+${digitsFromPhone(phone)}`;
    const vkUrl = site.social?.vk?.url || "";
    if (state.formDone) {
      const followUp = state.formSentRemote
        ? `<p class="mt-3 text-ink/90">Мы получили заявку и перезвоним, чтобы подтвердить время и итоговую стоимость.</p>`
        : `<p class="mt-3 text-ink/90">Автоотправка с сайта пока не подключена. Позвоните или напишите в VK — передайте те же данные, и мы запишем вас.</p>
          <div class="req-form-followup">
            <a class="btn btn-primary" href="${esc(phoneHref)}">Позвонить: ${esc(phone)}</a>
            ${vkUrl ? `<a class="btn btn-glass" href="${esc(vkUrl)}" target="_blank" rel="noopener noreferrer">Написать ВКонтакте</a>` : ""}
          </div>`;
      return `<div id="lead-form-wrap" role="status" class="req-form-done">
        ${icon("circle-check", "size-10 text-amber")}
        <h3 class="display mt-4 text-xl font-semibold text-ink">Спасибо!</h3>
        ${followUp}
        ${btn({ variant: "glass", className: "mt-6", attrs: "data-reset-form", children: "Отправить ещё одну" })}
      </div>`;
    }
    const consentErr = state.formTried && !state.form.consent;
    return `<form id="lead-form-wrap" novalidate class="req-form">
      <div id="req-form-services-slot">${renderFormServicesSummary()}</div>
      <div class="req-form-fields">
        ${field("lead-name", "name", "Ваше имя", false, 'type="text" autocomplete="name" data-field="name"')}
        ${field("lead-phone", "phone", "Телефон", false, 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" data-field="phone"')}
        ${field("lead-car", "car", "Марка и модель авто", true, 'type="text" placeholder="Например, Mazda 6" data-field="car"')}
      </div>
      <div>
        <label class="consent">
          <input type="checkbox" id="lead-consent" name="consent" data-field="consent" ${state.form.consent ? "checked" : ""}>
          <span>Я даю <a href="./legal/consent.html" data-legal-popup>согласие на обработку персональных данных</a> и принимаю <a href="./legal/privacy.html" data-legal-popup>политику конфиденциальности</a>.</span>
        </label>
        ${consentErr ? `<p class="consent-error mt-1.5" id="lead-consent-error">Нужно согласие на обработку персональных данных</p>` : ""}
      </div>
      ${btn({
        variant: "primary",
        arrow: true,
        type: "submit",
        className: "w-full",
        attrs: state.formSending ? "disabled" : "",
        children: state.formSending ? "Оформляем…" : "Оформить заявку",
      })}
    </form>`;
  }

  function renderPriceStandardNote() {
    return `<div class="req-standard flex gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
      ${icon("shield-check", "mt-0.5 size-5 shrink-0 text-amber")}
      <p class="text-[13px] leading-relaxed text-chrome">
        <span class="block font-semibold text-ink">${esc(site.sections.request.standard.title)}</span>
        ${esc(site.sections.request.standard.text)}
      </p>
    </div>`;
  }

  function renderPanel() {
    const b = booking();
    const hasSum = b.total > 0;
    const totalLine = hasSum ? `от ${formatPrice(b.total)}` : "";
    return `<aside aria-label="Смета работ" class="req-panel glass p-6 lg:sticky lg:top-24" id="req-panel">
      <div class="flex items-center justify-between gap-3">
        <h3 class="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.28em] text-chrome">
          <span class="size-1.5 rounded-full bg-amber" aria-hidden="true"></span>Смета работ
        </h3>
        <span class="glass rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-chrome">${esc(site.brand.short)}</span>
      </div>
      <div id="req-selected">${renderSelectedList()}</div>
      <div class="req-total-block mt-6 border-t border-white/10 pt-5">
        <div class="req-total-line${hasSum ? " req-total-line--has-sum" : ""}">
          <p class="req-total-label eyebrow !text-chrome">Расчётная стоимость</p>
          <span class="req-total"${hasSum ? "" : ' aria-hidden="true"'}>${hasSum ? totalLine : "—"}</span>
        </div>
        <p class="req-total-note" id="req-total-note">${esc(totalNoteText())}</p>
      </div>
      <div class="req-standard-wrap mt-6">${renderPriceStandardNote()}</div>
      <div id="lead-form-slot" class="req-form-slot">${renderForm()}</div>
    </aside>`;
  }

  function priceGroupSlug(group) {
    return group.replace(/\s+/g, "-").toLowerCase();
  }

  function isPriceGroupOpen(group) {
    if (state.category !== ALL) return state.category === group;
    return state.priceGroupOpen[group] !== false;
  }

  function togglePriceGroup(group) {
    if (state.category !== ALL) return;
    state.priceGroupOpen[group] = !isPriceGroupOpen(group);
    const list = document.getElementById("req-list");
    if (list) list.innerHTML = renderRequestList();
  }

  function renderRequestList() {
    const categories =
      state.category === ALL
        ? groups.filter((g) => site.priceList.some((item) => item.group === g))
        : [state.category];
    return categories
      .map((group) => {
        const items = site.priceList.filter((item) => item.group === group);
        if (!items.length) return "";
        const slug = priceGroupSlug(group);
        const open = isPriceGroupOpen(group);
        const accordion = state.category === ALL;
        const label = priceGroupLabel(group);
        const count = `<span class="req-group-count">${items.length}</span>`;
        const head =
          accordion
            ? `<h3 class="req-group-heading">
              <button type="button" class="req-group-toggle" aria-expanded="${open}" aria-controls="req-gr-body-${slug}" id="req-gr-${slug}" data-req-group-toggle="${esc(group)}">
                <span class="req-group-title-text">${esc(label)}</span>
                <span class="req-group-meta">${count}${icon("chevron-down", "req-group-chevron size-5")}</span>
              </button>
            </h3>`
            : `<h3 class="req-group-heading req-group-heading--plain"><span class="req-group-title-text" id="req-gr-${slug}">${esc(label)}</span>${count}</h3>`;
        return `<section class="req-group${open ? " req-group--open" : ""}" data-req-group="${esc(group)}">
          ${head}
          <div class="req-group-rows" id="req-gr-body-${slug}" ${open ? "" : "hidden"}>${items.map((item) => renderPriceRow(item, { hideGroup: true })).join("")}</div>
        </section>`;
      })
      .join("");
  }

  function renderRequest() {
    return `<section id="request" aria-labelledby="request-title" class="section relative isolate">
      ${backdrop("studio-car", 0.5)}
      <div class="container-x">
        <div class="req-layout">
          ${heading({
            ...site.sections.request,
            id: "request-title",
            className: "req-layout-intro req-aside-head max-w-3xl",
            leadClass: "mt-3 text-sm md:text-base",
          })}
          <div class="req-layout-filters">${renderPills()}</div>
          <div class="req-layout-list req-split min-w-0">
            <div class="req-list min-w-0" id="req-list">${renderRequestList()}</div>
            ${renderMini()}
          </div>
          <div class="req-layout-panel req-aside min-w-0">${renderPanel()}</div>
        </div>
      </div>
    </section>`;
  }

  function renderFooter() {
    if (window.ML_LEGAL && typeof window.ML_LEGAL.siteFooterHtml === "function") {
      return window.ML_LEGAL.siteFooterHtml({ prefix: "./legal/", home: true });
    }
    return "";
  }

  function renderLegalBar() {
    return "";
  }

  function renderCookieBanner() {
    if (window.ML_LEGAL && typeof window.ML_LEGAL.cookieHtml === "function") {
      return window.ML_LEGAL.cookieHtml("./legal/cookies.html");
    }
    return `<div id="cookie-banner" class="cookie-banner" hidden role="dialog" aria-label="Уведомление об использовании cookie">
      <p>Мы используем cookie, чтобы сайт работал стабильно и было удобнее пользоваться формой заявки. Подробности — в <a href="./legal/cookies.html">политике cookie</a>.</p>
      <button type="button" class="btn btn-primary" data-cookie-accept><span class="relative inline-flex items-center gap-2">Понятно</span></button>
    </div>`;
  }

  function renderPage() {
    const app = document.getElementById("app");
    app.innerHTML = `${renderHeader()}
      <main class="min-h-screen bg-obsidian text-ink">
        ${renderHero()}
        ${renderWorks()}
        ${textStrip(site.strips.services, "amber")}
        ${site.services.length ? renderServices() : ""}
        ${textStrip(site.strips.brand)}
        ${renderReviews()}
        ${renderRequest()}
        ${renderFaq()}
      </main>
      ${renderFooter()}
      ${renderLegalBar()}
      ${renderCookieBanner()}`;
  }

  function syncServiceRowStates() {
    const list = document.getElementById("svc-list");
    if (!list) return;
    const b = booking();
    list.querySelectorAll(".svc-item--row").forEach((li) => {
      const key = li.getAttribute("data-key");
      const svc = site.services.find((s) => s.key === key);
      const index = site.services.indexOf(svc);
      if (!svc || index < 0) return;
      const open = state.serviceOpenDesktop === svc.key;
      const highlighted = state.serviceHover === index || open;
      li.setAttribute("data-active", String(highlighted));
      li.setAttribute("data-open", String(open));
      const row = li.querySelector(".svc-row");
      if (row) row.setAttribute("aria-expanded", String(open));
      const desc = li.querySelector(".svc-desc");
      if (desc) desc.classList.toggle("svc-desc--clamp", !open);
      const panel = li.querySelector(".svc-row-panel");
      if (panel) panel.setAttribute("data-open", String(open));
      const canBook = svcCanBook(svc);
      if (!canBook) return;
      const selected = b.isSelected(svc.priceItem);
      const pill = li.querySelector(".svc-pill");
      if (pill) {
        pill.setAttribute("data-selected", String(selected));
        pill.innerHTML = `${selected ? icon("check", "size-4") : icon("plus", "size-4")}${selected ? "В заявке" : "В заявку"}`;
      }
      const act = li.querySelector(".svc-act--main[data-toggle-item]");
      if (act) {
        act.setAttribute("aria-pressed", String(selected));
        act.innerHTML = `${selected ? icon("check", "size-4") : icon("plus", "size-4")}${selected ? "В заявке — убрать" : "Добавить в заявку"}`;
      }
    });
  }

  function syncServicesCaption() {
    const caption = document.querySelector("#services .svc-caption");
    if (!caption) return;
    const active = site.services[activeServiceIndex()] || site.services[0];
    const title = caption.querySelector(".svc-caption-title");
    if (title) title.textContent = active.title;
    let priceEl = caption.querySelector(".svc-caption-price");
    if (active.price) {
      if (!priceEl) {
        priceEl = document.createElement("span");
        priceEl.className = "svc-caption-price";
        caption.appendChild(priceEl);
      }
      priceEl.textContent = active.price;
    } else if (priceEl) {
      priceEl.remove();
    }
  }

  function syncServicesFoot() {
    const foot = document.getElementById("svc-foot");
    if (foot) foot.innerHTML = servicesFootHtml();
  }

  function canPatchServicesChrome() {
    return isSplit() && site.beforeAfter[0] && document.querySelector("#services .svc-frame--compare");
  }

  function patchServicesChrome() {
    syncServiceRowStates();
    syncServicesCaption();
    syncServicesFoot();
  }

  function refreshServicesChrome() {
    const root = document.getElementById("services");
    if (!root) return;
    if (canPatchServicesChrome()) {
      patchServicesChrome();
      return;
    }
    const next = document.createElement("div");
    next.innerHTML = renderServices();
    root.replaceWith(next.firstElementChild);
    bindServices();
    bindBeforeAfter();
  }

  function preloadBeforeAfterPair() {
    const pair = site.beforeAfter[0];
    if (!pair) return;
    [pair.before.src, pair.after.src].forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    });
  }

  function refreshBooking() {
    const list = document.getElementById("req-list");
    if (list) list.innerHTML = renderRequestList();
    const mini = document.getElementById("req-mini");
    if (mini) {
      const wrap = document.createElement("div");
      wrap.innerHTML = renderMini();
      mini.replaceWith(wrap.firstElementChild);
    }
    const selected = document.getElementById("req-selected");
    if (selected) selected.innerHTML = renderSelectedList();
    const panel = document.getElementById("req-panel");
    if (panel) {
      const line = panel.querySelector(".req-total-line");
      const totalEl = panel.querySelector(".req-total-line .req-total");
      const b = booking();
      const hasSum = b.total > 0;
      if (line) line.classList.toggle("req-total-line--has-sum", hasSum);
      if (totalEl) {
        totalEl.textContent = hasSum ? `от ${formatPrice(b.total)}` : "—";
        totalEl.setAttribute("aria-hidden", hasSum ? "false" : "true");
      }
      const note = document.getElementById("req-total-note");
      if (note) note.textContent = totalNoteText();
    }
    const servicesSlot = document.getElementById("req-form-services-slot");
    if (servicesSlot && !state.formDone) servicesSlot.innerHTML = renderFormServicesSummary();
    document.querySelectorAll(".req-row").forEach((row) => {
      const key = row.getAttribute("data-toggle-item");
      row.setAttribute("aria-pressed", String(booking().isSelected(key)));
    });
  }

  function sectionScrollOffset(el) {
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop);
    if (Number.isFinite(margin) && margin > 0) return margin;
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    return Number.isFinite(pad) ? pad : 0;
  }

  function headerScrollInset() {
    const root = document.documentElement;
    const header = parseFloat(getComputedStyle(root).getPropertyValue("--header-offset"));
    if (Number.isFinite(header) && header > 0) return header;
    const bar = document.getElementById("site-header");
    return bar ? Math.ceil(bar.getBoundingClientRect().height) : 0;
  }

  function sectionTitleScrollGap() {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    const gap =
      parseFloat(style.getPropertyValue("--section-title-scroll-gap")) ||
      parseFloat(style.getPropertyValue("--works-title-scroll-gap"));
    return Number.isFinite(gap) ? gap : 16;
  }

  function sectionTitleAnchor(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return null;
    const labelled = section.getAttribute("aria-labelledby");
    if (labelled) {
      const titleEl = document.getElementById(labelled);
      if (titleEl) {
        return (
          titleEl.closest("header") ||
          titleEl.closest(".faq-intro") ||
          titleEl.closest(".about-intro-copy") ||
          titleEl.parentElement
        );
      }
    }
    return (
      section.querySelector("header") ||
      section.querySelector(".faq-intro") ||
      section.querySelector(".about-intro-copy") ||
      section.querySelector(".container-x > header")
    );
  }

  function scrollToSectionById(id, { updateHash = true, forceSmooth = false } = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    let top;
    if (id === "hero") {
      top = 0;
    } else {
      const head = sectionTitleAnchor(id);
      if (head) {
        top = head.getBoundingClientRect().top + window.scrollY - headerScrollInset() - sectionTitleScrollGap();
      } else {
        top = el.getBoundingClientRect().top + window.scrollY - sectionScrollOffset(el);
      }
    }
    window.scrollTo({ top: Math.max(0, top), behavior: forceSmooth || !reducedMotion() ? "smooth" : "auto" });
    if (updateHash) history.pushState(null, "", `#${id}`);
  }

  function goToForm() {
    const el = document.getElementById("lead-name") || document.getElementById("lead-form-wrap");
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - headerScrollInset() - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion() ? "auto" : "smooth" });
    window.setTimeout(() => document.getElementById("lead-name")?.focus({ preventScroll: true }), 600);
  }

  function bindHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;

    const menuBtn = document.getElementById("header-menu-btn");
    const mobileNav = document.getElementById("header-nav-mobile");

    const setHeaderOffset = () => {
      const topbar = document.getElementById("site-topbar");
      const topbarH = topbar ? Math.ceil(topbar.getBoundingClientRect().height) : 0;
      const h = Math.ceil(header.getBoundingClientRect().height);
      const root = document.documentElement;
      root.style.setProperty("--topbar-offset", `${topbarH}px`);
      root.style.setProperty("--header-offset", `${h + topbarH}px`);
      const banner = document.getElementById("cookie-banner");
      let menuGap = 12;
      if (banner && !banner.hidden) {
        const rect = banner.getBoundingClientRect();
        if (rect.height > 8 && rect.top < window.innerHeight) {
          menuGap = Math.max(12, Math.ceil(window.innerHeight - rect.top + 10));
        }
      }
      header.style.setProperty("--header-menu-bottom", `${menuGap}px`);
    };

    const navLinks = () => header.querySelectorAll("a.header-nav-link, a.header-mobile-link");

    const updateActiveNav = () => {
      const marker = headerScrollInset() + 28;
      let current = "";
      site.nav.forEach((item) => {
        const id = String(item.href || "").replace(/^#/, "");
        const section = id ? document.getElementById(id) : null;
        if (!section) return;
        if (section.getBoundingClientRect().top <= marker) current = item.href;
      });
      navLinks().forEach((link) => {
        const on = Boolean(current) && link.getAttribute("href") === current;
        link.classList.toggle("is-active", on);
        if (on) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    };

    const setScrolled = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
      setHeaderOffset();
      updateActiveNav();
    };

    const closeMenu = ({ restoreFocus = false } = {}) => {
      if (!menuBtn || !mobileNav) return;
      const wasOpen = menuBtn.getAttribute("aria-expanded") === "true";
      mobileNav.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Открыть меню");
      header.classList.remove("is-menu-open");
      setHeaderOffset();
      if (restoreFocus && wasOpen) menuBtn.focus();
    };

    const openMenu = ({ focusFirst = false } = {}) => {
      if (!menuBtn || !mobileNav) return;
      mobileNav.hidden = false;
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.setAttribute("aria-label", "Закрыть меню");
      header.classList.add("is-menu-open");
      setHeaderOffset();
      if (focusFirst) mobileNav.querySelector("a")?.focus({ preventScroll: true });
    };

    const toggleMenu = ({ focusFirst = false } = {}) => {
      if (!mobileNav) return;
      if (mobileNav.hidden) openMenu({ focusFirst });
      else closeMenu({ restoreFocus: focusFirst });
    };

    setScrolled();
    setHeaderOffset();
    requestAnimationFrame(setHeaderOffset);
    const cookieBanner = document.getElementById("cookie-banner");
    if (cookieBanner) {
      new MutationObserver(setHeaderOffset).observe(cookieBanner, {
        attributes: true,
        attributeFilter: ["hidden"],
      });
      if (window.ResizeObserver) new ResizeObserver(setHeaderOffset).observe(cookieBanner);
    }

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          setScrolled();
          ticking = false;
        });
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 1024px)").matches) closeMenu();
      setHeaderOffset();
    });

    menuBtn?.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMenu({ focusFirst: event.detail === 0 });
    });

    header.querySelector(".header-menu-backdrop")?.addEventListener("click", () => closeMenu());

    mobileNav?.querySelectorAll("a.header-mobile-link").forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu({ restoreFocus: true });
    });

    document.addEventListener("click", (event) => {
      if (!header.contains(event.target)) closeMenu();
    });
  }

  function bindStats() {
    const list = document.getElementById("about-stats");
    if (!list) return;
    const run = () => {
      list.querySelectorAll("[data-stat]").forEach((el) => {
        const value = Number(el.dataset.value);
        const decimals = Number(el.dataset.decimals || 0);
        if (reducedMotion()) {
          el.textContent = formatStat(value, decimals);
          return;
        }
        const start = performance.now();
        const duration = 1800;
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = formatStat(value * eased, decimals);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(list);
  }

  function bindServices() {
    const list = document.getElementById("svc-list");
    if (!list) return;
    list.querySelectorAll(".svc-item--row").forEach((li, index) => {
      li.addEventListener("mouseenter", () => {
        state.serviceHover = index;
        refreshServicesChrome();
      });
      li.addEventListener("mouseleave", () => {
        if (state.serviceHover === index) state.serviceHover = null;
        refreshServicesChrome();
      });
    });
  }

  function bindWorks() {
    const section = document.getElementById("works");
    const lightbox = document.getElementById("works-lightbox");
    if (!section || !lightbox) return;

    const items = worksItems();
    if (lightbox.parentElement !== document.body) document.body.appendChild(lightbox);

    const dialog = lightbox.querySelector(".works-lightbox__dialog");
    const stage = lightbox.querySelector(".works-lightbox__stage");
    const img = lightbox.querySelector(".works-lightbox__img");
    const title = lightbox.querySelector("#works-lightbox-title");
    const count = lightbox.querySelector(".works-lightbox__count");
    const job = lightbox.querySelector(".works-lightbox__job");
    const status = lightbox.querySelector("#works-lightbox-status");
    const loading = lightbox.querySelector(".works-lightbox__loading");
    const fallback = lightbox.querySelector(".works-lightbox__fallback");
    const closeBtn = lightbox.querySelector("[data-works-close]");
    const prevBtn = lightbox.querySelector("[data-works-prev]");
    const nextBtn = lightbox.querySelector("[data-works-next]");

    let index = 0;
    let token = 0;
    let open = false;
    let lastFocus = null;
    let swipe = null;

    const setBusy = (busy) => {
      stage.classList.toggle("is-loading", busy);
      if (loading) loading.hidden = !busy;
      lightbox.setAttribute("aria-busy", busy ? "true" : "false");
    };

    const show = (nextIndex) => {
      const total = items.length;
      if (!total) return;
      index = (nextIndex + total) % total;
      const card = items[index];
      const label = workLabel(card);
      const my = ++token;
      const full = card.src;
      const thumb = card.srcSmall || full;

      title.textContent = label;
      count.textContent = `${index + 1} из ${total}`;
      const service = String(card.service || card.job || "").trim();
      job.textContent = service || "Вид работ не указан";
      job.classList.toggle("is-placeholder", !service);
      status.textContent = `${label}. Фото ${index + 1} из ${total}.`;
      if (prevBtn) prevBtn.disabled = total < 2;
      if (nextBtn) nextBtn.disabled = total < 2;
      img.alt = card.alt || label;
      img.width = Number(card.width) || 1280;
      img.height = Number(card.height) || 800;
      if (fallback) fallback.hidden = true;

      const reveal = (src, broken) => {
        if (my !== token) return;
        if (broken) {
          img.removeAttribute("src");
          if (fallback) fallback.hidden = false;
          setBusy(false);
          return;
        }
        if (img.getAttribute("src") !== src) img.src = src;
        setBusy(false);
      };

      if (img.getAttribute("src") === full && img.complete && img.naturalWidth > 0) {
        setBusy(false);
      } else {
        setBusy(true);
        const pre = new Image();
        pre.decoding = "async";
        pre.onload = () => reveal(full, false);
        pre.onerror = () => {
          if (my !== token) return;
          if (thumb && thumb !== full) {
            const small = new Image();
            small.decoding = "async";
            small.onload = () => reveal(thumb, false);
            small.onerror = () => reveal("", true);
            small.src = thumb;
          } else {
            reveal("", true);
          }
        };
        pre.src = full;
        if (pre.complete) {
          if (pre.naturalWidth > 0) reveal(full, false);
          else pre.onerror();
        }
      }

      const ahead = items[(index + 1) % total];
      if (ahead && ahead.src && ahead.src !== full) {
        const warm = new Image();
        warm.decoding = "async";
        warm.src = ahead.src;
      }
    };

    const focusables = () => [...lightbox.querySelectorAll("button:not(:disabled)")];

    const onKey = (event) => {
      if (!open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1);
        return;
      }
      if (event.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !lightbox.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !lightbox.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    const setInert = (value) => {
      const app = document.getElementById("app");
      if (app && "inert" in app) app.inert = value;
    };

    const openAt = (nextIndex, opener) => {
      if (!items.length) return;
      lastFocus = opener || document.activeElement;
      lightbox.hidden = false;
      document.body.classList.add("works-lightbox-open");
      setInert(true);
      open = true;
      show(nextIndex);
      document.addEventListener("keydown", onKey);
      closeBtn?.focus();
    };

    const close = () => {
      if (!open) return;
      open = false;
      token += 1;
      lightbox.hidden = true;
      document.body.classList.remove("works-lightbox-open");
      setInert(false);
      setBusy(false);
      document.removeEventListener("keydown", onKey);
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    section.querySelectorAll(".work-card-img").forEach((image) => {
      image.addEventListener("error", () => {
        image.closest(".work-card")?.classList.add("is-broken");
      });
    });

    section.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-work-index]");
      if (!btn || !section.contains(btn)) return;
      const nextIndex = Number(btn.getAttribute("data-work-index"));
      if (!Number.isInteger(nextIndex) || !items[nextIndex]) return;
      openAt(nextIndex, btn);
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target.closest("[data-works-close]")) {
        close();
        return;
      }
      if (event.target.closest("[data-works-prev]")) {
        show(index - 1);
        return;
      }
      if (event.target.closest("[data-works-next]")) {
        show(index + 1);
        return;
      }
      if (dialog && !dialog.contains(event.target)) close();
    });

    const trackSwipe = (event) => {
      if (!open || event.button !== 0) return;
      if (event.target.closest("button")) return;
      swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
      lightbox.setPointerCapture?.(event.pointerId);
    };

    lightbox.addEventListener("pointerdown", trackSwipe);
    lightbox.addEventListener("pointerup", (event) => {
      if (!swipe || swipe.id !== event.pointerId) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
      show(dx < 0 ? index + 1 : index - 1);
    });
    lightbox.addEventListener("pointercancel", () => {
      swipe = null;
    });
  }

  function syncReviewToggles() {
    const mobile = window.matchMedia("(max-width: 767.98px)").matches;
    document.querySelectorAll("#reviews [data-toggle-review]").forEach((btn) => {
      const quote = btn.closest("[data-review]")?.querySelector(".review-text");
      if (!quote) return;
      if (!mobile) {
        btn.hidden = true;
        return;
      }
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.hidden = open ? false : quote.scrollHeight <= quote.clientHeight + 2;
    });
  }

  function syncReviewChrome() {
    const track = document.getElementById("review-track");
    if (!track) return;
    const cards = [...track.querySelectorAll(".review-card")];
    const label = document.getElementById("review-progress");
    const prev = document.querySelector("#reviews [data-reviews-dir='-1']");
    const next = document.querySelector("#reviews [data-reviews-dir='1']");
    if (!cards.length) return;
    const trackLeft = track.getBoundingClientRect().left;
    let index = 0;
    let best = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.getBoundingClientRect().left - trackLeft);
      if (dist < best) {
        best = dist;
        index = i;
      }
    });
    if (label) label.textContent = `${index + 1} из ${cards.length}`;
    const mobile = window.matchMedia("(max-width: 767.98px)").matches;
    if (prev) prev.disabled = !mobile || index <= 0;
    if (next) next.disabled = !mobile || index >= cards.length - 1;
    syncReviewToggles();
  }

  function bindReviews() {
    const track = document.getElementById("review-track");
    if (!track) return;
    track.addEventListener("scroll", () => syncReviewChrome(), { passive: true });
    window.addEventListener("resize", () => syncReviewChrome());
    syncReviewChrome();
  }

  function bindBeforeAfter() {
    document.querySelectorAll("[data-ba]").forEach((card) => {
      const frame = card.querySelector(".ba-frame");
      const handle = card.querySelector("[data-ba-handle]");
      const hint = card.querySelector(".ba-hint");
      const touch = isTouch();
      let target = touch ? 50 : 0;
      let current = target;
      let raf = 0;
      let pointer = null;

      const setPos = (value, snap = false) => {
        target = clampPos(value);
        if (snap || reducedMotion()) {
          current = target;
          frame.style.setProperty("--pos", `${current}%`);
        } else {
          const step = () => {
            const delta = target - current;
            current = Math.abs(delta) < 0.1 ? target : current + delta * 0.18;
            frame.style.setProperty("--pos", `${current}%`);
            if (current !== target) raf = requestAnimationFrame(step);
          };
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(step);
        }
      };

      const posFromEvent = (event) => {
        const rect = frame.getBoundingClientRect();
        if (!rect.width) return target;
        return ((event.clientX - rect.left) / rect.width) * 100;
      };

      frame.addEventListener("pointermove", (event) => {
        if (event.pointerType === "mouse" && !touch) {
          setPos(posFromEvent(event), true);
          return;
        }
        if (!pointer || pointer.id !== event.pointerId) return;
        if (!pointer.active) {
          const dx = Math.abs(event.clientX - pointer.x);
          const dy = Math.abs(event.clientY - pointer.y);
          if (dy > 8 && dy > dx) {
            pointer = null;
            return;
          }
          if (dx < 6) return;
          pointer.active = true;
          frame.setPointerCapture(event.pointerId);
        }
        setPos(posFromEvent(event), true);
      });
      frame.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "mouse" || touch) {
          pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, active: false };
        }
        if (hint) hint.remove();
      });
      const end = (event) => {
        const p = pointer;
        pointer = null;
        if (p && !p.active && event.type === "pointerup") setPos(posFromEvent(event));
        handle.setAttribute("aria-valuenow", String(Math.round(target)));
        handle.setAttribute("aria-valuetext", `После: ${Math.round(target)}%`);
      };
      frame.addEventListener("pointerup", end);
      frame.addEventListener("pointercancel", end);
      frame.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse" && !touch) setPos(touch ? 50 : 0);
      });
      handle.addEventListener("keydown", (event) => {
        const map = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -20, PageUp: 20 };
        let next;
        if (event.key in map) next = target + map[event.key];
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = 100;
        if (next !== undefined) {
          event.preventDefault();
          if (hint) hint.remove();
          setPos(next);
          handle.setAttribute("aria-valuenow", String(Math.round(clampPos(next))));
          handle.setAttribute("aria-valuetext", `После: ${Math.round(clampPos(next))}%`);
        }
      });
    });
  }

  function bindFormSlot() {
    const form = document.querySelector("#lead-form-slot form");
    if (!form) return;
    form.addEventListener("input", (event) => {
      const fieldName = event.target.getAttribute("data-field");
      if (!fieldName) return;
      if (fieldName === "consent") {
        state.form.consent = event.target.checked;
        return;
      }
      let value = event.target.value;
      if (fieldName === "phone") value = maskPhone(state.form.phone, value, event.target.selectionStart);
      state.form[fieldName] = value;
      if (fieldName === "phone" && event.target.value !== value) {
        event.target.value = value;
      }
    });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      state.formTried = true;
      const errors = validateForm(state.form);
      if (Object.keys(errors).length) {
        const first = ["name", "phone", "car", "consent"].find((k) => errors[k]);
        const map = { name: "lead-name", phone: "lead-phone", car: "lead-car", consent: "lead-consent" };
        refreshForm();
        document.getElementById(map[first])?.focus();
        return;
      }
      state.formSending = true;
      refreshForm();
      const b = booking();
      try {
        const result = await site.submitLead({
          name: state.form.name,
          phone: state.form.phone,
          car: state.form.car,
          items: b.items.map((item) => ({ key: item.key, title: item.title, group: item.group, price: item.price ?? null })),
          total: b.total,
          hasOnRequest: b.hasOnRequest,
        });
        state.formSending = false;
        state.formSentRemote = !!(result && result.sent);
        state.formDone = true;
        refreshForm();
      } catch (err) {
        state.formSending = false;
        refreshForm();
        alert("Не получилось отправить заявку. Попробуйте ещё раз.");
        console.error(err);
      }
    });
  }

  function refreshForm() {
    const slot = document.getElementById("lead-form-slot");
    if (!slot) return;
    slot.innerHTML = renderForm();
    bindFormSlot();
  }

  function bindGlobal() {
    document.addEventListener("click", (event) => {
      const anchor = event.target.closest('a[href^="#"]');
      if (anchor) {
        const raw = anchor.getAttribute("href");
        if (raw && raw.length > 1) {
          const url = new URL(anchor.href, window.location.href);
          const normPath = (path) => path.replace(/\/index\.html$/i, "/").replace(/\/$/, "") || "/";
          if (url.origin === window.location.origin && normPath(url.pathname) === normPath(window.location.pathname)) {
            const id = decodeURIComponent(raw.slice(1));
            if (document.getElementById(id)) {
              event.preventDefault();
              scrollToSectionById(id, { forceSmooth: anchor.hasAttribute("data-smooth-scroll") });
              const mobileNav = document.getElementById("header-nav-mobile");
              const menuBtn = document.getElementById("header-menu-btn");
              if (mobileNav && !mobileNav.hidden) {
                mobileNav.hidden = true;
                menuBtn?.setAttribute("aria-expanded", "false");
                menuBtn?.setAttribute("aria-label", "Открыть меню");
                document.getElementById("site-header")?.classList.remove("is-menu-open");
              }
              return;
            }
          }
        }
      }
      const toggleService = event.target.closest("[data-toggle-service]");
      if (toggleService) {
        const key = toggleService.getAttribute("data-toggle-service");
        if (isSplit()) state.serviceOpenDesktop = state.serviceOpenDesktop === key ? null : key;
        else state.serviceOpenTouch = state.serviceOpenTouch === key ? null : key;
        refreshServicesChrome();
        return;
      }
      const toggleItemBtn = event.target.closest("[data-toggle-item]");
      if (toggleItemBtn) {
        toggleItem(toggleItemBtn.getAttribute("data-toggle-item"));
        return;
      }
      const removeBtn = event.target.closest("[data-remove-item]");
      if (removeBtn) {
        removeItem(removeBtn.getAttribute("data-remove-item"));
        return;
      }
      if (event.target.closest("[data-go-form]")) {
        goToForm();
        return;
      }
      const groupToggle = event.target.closest("[data-req-group-toggle]");
      if (groupToggle) {
        togglePriceGroup(groupToggle.getAttribute("data-req-group-toggle"));
        return;
      }
      const cat = event.target.closest("[data-category]");
      if (cat) {
        state.category = cat.getAttribute("data-category");
        if (state.category !== ALL) state.priceGroupOpen[state.category] = true;
        const pills = document.getElementById("req-pills");
        if (pills) {
          const fresh = Object.assign(document.createElement("div"), { innerHTML: renderPills() }).firstElementChild;
          pills.replaceWith(fresh);
        }
        const list = document.getElementById("req-list");
        if (list) list.innerHTML = renderRequestList();
        return;
      }
      const reviewCardTap = event.target.closest(".review-card");
      if (reviewCardTap && isTouch() && !event.target.closest("a, button")) {
        const track = document.getElementById("review-track");
        track?.querySelectorAll(".review-card").forEach((c) => c.classList.remove("review-card--pressed"));
        reviewCardTap.classList.add("review-card--pressed");
        return;
      }
      const reviewBtn = event.target.closest("[data-toggle-review]");
      if (reviewBtn) {
        const key = reviewBtn.getAttribute("data-toggle-review");
        state.reviewOpen[key] = !state.reviewOpen[key];
        const card = reviewBtn.closest("[data-review]");
        const quote = card?.querySelector("blockquote");
        quote?.classList.toggle("review-text-clamp", !state.reviewOpen[key]);
        reviewBtn.setAttribute("aria-expanded", String(!!state.reviewOpen[key]));
        reviewBtn.textContent = state.reviewOpen[key] ? "Свернуть" : "Читать полностью";
        syncReviewToggles();
        return;
      }
      const dirBtn = event.target.closest("[data-reviews-dir]");
      if (dirBtn && !dirBtn.disabled) {
        const track = document.getElementById("review-track");
        if (track) {
          const dir = Number(dirBtn.getAttribute("data-reviews-dir"));
          const card = track.querySelector(".review-card");
          const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
          const width = (card?.getBoundingClientRect().width ?? track.clientWidth) + gap;
          track.scrollBy({ left: dir * width, behavior: reducedMotion() ? "auto" : "smooth" });
        }
        return;
      }
      if (event.target.closest("[data-unlock-map]")) {
        state.mapUnlocked = true;
        event.target.closest("[data-unlock-map]").remove();
        return;
      }
      if (event.target.closest("[data-reset-form]")) {
        state.form = { name: "", phone: "", car: "", consent: false };
        state.formTried = false;
        state.formSending = false;
        state.formDone = false;
        state.formSentRemote = false;
        clearItems();
        refreshForm();
        return;
      }
    });

    let splitNow = isSplit();
    window.addEventListener("resize", () => {
      const next = isSplit();
      if (next !== splitNow) {
        splitNow = next;
        refreshServicesChrome();
      }
    });
  }

  applyTheme();
  renderPage();
  preloadBeforeAfterPair();
  if (window.ML_LEGAL && typeof window.ML_LEGAL.syncSchema === "function") {
    window.ML_LEGAL.syncSchema();
  }
  if (location.hash.length > 1) {
    const id = decodeURIComponent(location.hash.slice(1));
    if (document.getElementById(id)) {
      requestAnimationFrame(() => scrollToSectionById(id, { updateHash: false }));
    }
  }
  bindHeader();
  bindStats();
  bindServices();
  bindWorks();
  bindBeforeAfter();
  bindFormSlot();
  bindReviews();
  bindGlobal();
  bindCookieBanner();

  function bindCookieBanner() {
    if (window.ML_LEGAL && typeof window.ML_LEGAL.bindCookie === "function") {
      window.ML_LEGAL.bindCookie();
      return;
    }
    const banner = document.getElementById("cookie-banner");
    if (!banner) return;
    try {
      if (localStorage.getItem("ml-cookie-consent") === "1") return;
    } catch (_) {}
    banner.hidden = false;
    banner.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
      try { localStorage.setItem("ml-cookie-consent", "1"); } catch (_) {}
      banner.hidden = true;
    });
  }
})();
