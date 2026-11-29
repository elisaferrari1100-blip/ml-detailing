/* Закреплённый сайдбар. Данные берёт из ML_SITE, разметку страницы не меняет. */
(() => {
  const site = window.ML_SITE;
  if (!site || document.getElementById("ml-dock")) return;
  if (!document.getElementById("app")) return;

  const contacts = site.contacts || {};
  const vk = site.social && site.social.vk;
  const nav = Array.isArray(site.nav) ? site.nav : [];
  const phone = contacts.phone || "";
  const tel = phone.replace(/[^\d+]/g, "");
  const schedule = `${contacts.schedule || ""}${contacts.scheduleNote ? " " + contacts.scheduleNote : ""}`.trim();
  const desktopMq = window.matchMedia("(min-width: 1180px)");

  const esc = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const svg = (paths) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  const iconPhone = svg(
    '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>'
  );
  const iconBook = svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>');
  const iconVk = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.684 0H8.316C1.592 0 0 1.592 0 8.316v7.368C0 22.408 1.592 24 8.316 24h7.368C22.408 24 24 22.408 24 15.684V8.316C24 1.592 22.408 0 15.684 0zm3.692 17.123h-1.744c-.66 0-.862-.525-2.049-1.727-1.033-1-1.49-1.135-1.744-1.135-.356 0-.458.102-.458.593v1.575c0 .424-.135.678-1.253.678-1.846 0-3.896-1.118-5.335-3.202C4.624 10.857 4.03 8.57 4.03 8.096c0-.254.102-.491.593-.491h1.744c.44 0 .61.203.78.677.863 2.49 2.303 4.675 2.896 4.675.22 0 .322-.102.322-.66V9.721c-.068-1.186-.695-1.287-.695-1.71 0-.203.17-.407.44-.407h2.744c.373 0 .508.203.508.643v3.473c0 .372.17.508.271.508.22 0 .407-.136.813-.542 1.254-1.406 2.151-3.574 2.151-3.574.119-.254.322-.491.763-.491h1.744c.525 0 .644.27.525.643-.22 1.017-2.354 4.031-2.354 4.031-.186.305-.254.44 0 .78.186.254.796.779 1.203 1.253.745.847 1.32 1.558 1.473 2.049.17.474-.085.712-.576.712z"/></svg>`;
  const iconMore = svg('<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>');
  const iconClose = svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');

  const phoneLink = phone
    ? `<a class="ml-dock-link" href="tel:${esc(tel)}">${iconPhone}<span>Звонок</span></a>`
    : "";
  const bookLink = `<a class="ml-dock-link ml-dock-link--book" href="#request" data-smooth-scroll>${iconBook}<span>Запись</span></a>`;
  const vkLink =
    vk && vk.url
      ? `<a class="ml-dock-link" href="${esc(vk.url)}" target="_blank" rel="noopener noreferrer">${iconVk}<span>VK</span></a>`
      : "";

  const phoneBlock = phone
    ? `<a class="ml-dock-phone" href="tel:${esc(tel)}">${esc(phone)}</a>`
    : "";
  const scheduleBlock = schedule ? `<p class="ml-dock-meta">${esc(schedule)}</p>` : "";
  const addressBlock = contacts.address
    ? `<a class="ml-dock-address" href="${esc(contacts.yandexOrgUrl || "#about")}"${
        contacts.yandexOrgUrl ? ' target="_blank" rel="noopener noreferrer"' : ""
      }>${esc(contacts.address)}</a>`
    : "";
  const vkCta =
    vk && vk.url
      ? `<a class="ml-dock-vk" href="${esc(vk.url)}" target="_blank" rel="noopener noreferrer">${esc(vk.cta || "Написать ВКонтакте")}</a>`
      : "";
  const navLinks = nav
    .map((item) => {
      const id = String(item.href || "").replace(/^#/, "");
      return `<li><a class="ml-dock-nav-link" href="${esc(item.href)}" data-smooth-scroll data-dock-section="${esc(id)}">${esc(item.label)}</a></li>`;
    })
    .join("");

  const root = document.documentElement;
  root.classList.add("ml-dock-on");

  const dock = document.createElement("aside");
  dock.id = "ml-dock";
  dock.className = "ml-dock";
  dock.setAttribute("aria-label", "Быстрые контакты и разделы");
  dock.innerHTML = `
    <button type="button" class="ml-dock-scrim" hidden tabindex="-1" aria-label="Закрыть панель"></button>
    <div class="ml-dock-rail">
      ${phoneLink}
      ${bookLink}
      ${vkLink}
      <button type="button" class="ml-dock-toggle" aria-expanded="false" aria-controls="ml-dock-panel">
        <span class="ml-dock-toggle-icon" aria-hidden="true"><span class="ml-dock-icon-more">${iconMore}</span><span class="ml-dock-icon-close">${iconClose}</span></span>
        <span class="ml-dock-toggle-label">Ещё</span>
      </button>
    </div>
    <div class="ml-dock-panel" id="ml-dock-panel" hidden>
      <div class="ml-dock-panel-head">
        <p class="ml-dock-kicker">Быстрая связь</p>
        <button type="button" class="ml-dock-close" aria-label="Закрыть панель">${iconClose}</button>
      </div>
      ${phoneBlock}
      ${scheduleBlock}
      ${addressBlock}
      <div class="ml-dock-actions">
        <a class="ml-dock-cta" href="#request" data-smooth-scroll>Записаться</a>
        ${vkCta}
      </div>
      ${
        navLinks
          ? `<nav class="ml-dock-nav" aria-label="Разделы"><p class="ml-dock-nav-label">Разделы</p><ul class="ml-dock-nav-list">${navLinks}</ul></nav>`
          : ""
      }
    </div>`;

  document.body.appendChild(dock);

  const panel = dock.querySelector("#ml-dock-panel");
  const scrim = dock.querySelector(".ml-dock-scrim");
  const toggle = dock.querySelector(".ml-dock-toggle");
  const toggleLabel = dock.querySelector(".ml-dock-toggle-label");

  const setOpen = (open) => {
    if (!panel || !toggle) return;
    panel.hidden = !open;
    if (scrim) scrim.hidden = !open || desktopMq.matches;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Закрыть контакты и разделы" : "Открыть контакты и разделы");
    dock.classList.toggle("is-open", open);
    if (toggleLabel) toggleLabel.textContent = open ? "Закрыть" : "Ещё";
    syncReserve();
  };

  /* Открытая карточка на широком экране забирает место справа, а не ложится на текст. */
  const syncReserve = () => {
    if (!desktopMq.matches) {
      root.style.removeProperty("--ml-dock-reserve");
      return;
    }
    const open = panel && !panel.hidden;
    root.style.setProperty("--ml-dock-reserve", open ? "384px" : "92px");
  };

  toggle?.addEventListener("click", () => setOpen(panel.hidden));
  dock.querySelector(".ml-dock-close")?.addEventListener("click", () => setOpen(false));
  scrim?.addEventListener("click", () => setOpen(false));

  dock.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || !dock.contains(link)) return;
    setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel && !panel.hidden) {
      event.preventDefault();
      setOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (!panel || panel.hidden) return;
    const target = event.target;
    if (!(target instanceof Node) || !target.isConnected) return;
    if (dock.contains(target)) return;
    setOpen(false);
  });

  const sectionLinks = [...dock.querySelectorAll("[data-dock-section]")];
  const setCurrent = (id) => {
    sectionLinks.forEach((link) => {
      const on = link.getAttribute("data-dock-section") === id;
      link.classList.toggle("is-current", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const sections = sectionLinks
    .map((link) => document.getElementById(link.getAttribute("data-dock-section")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const seen = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => seen.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0));
        let bestId = "";
        let best = 0;
        seen.forEach((ratio, id) => {
          if (ratio > best) {
            best = ratio;
            bestId = id;
          }
        });
        if (bestId) setCurrent(bestId);
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: [0, 0.15, 0.4] }
    );
    sections.forEach((section) => observer.observe(section));
  }

  const syncLift = () => {
    const banner = document.getElementById("cookie-banner");
    let lift = 0;
    if (banner && !banner.hidden && banner.getClientRects().length) {
      const top = banner.getBoundingClientRect().top;
      lift = Math.max(0, Math.round(window.innerHeight - top + 8));
    }
    root.style.setProperty("--ml-dock-lift", `${lift}px`);
  };

  /* Панель не выше шапки и не ниже круглой кнопки. Если места мало — на весь экран под шапкой. */
  const syncPanelBounds = () => {
    if (!panel || !toggle) return;
    if (desktopMq.matches) {
      dock.classList.remove("ml-dock-cover");
      panel.style.maxHeight = "";
      return;
    }
    const headerBottom = Math.ceil(document.getElementById("site-header")?.getBoundingClientRect().bottom || 0);
    root.style.setProperty("--ml-dock-top", `${headerBottom + 8}px`);
    const fabTop = toggle.getBoundingClientRect().top;
    const space = Math.floor(fabTop - headerBottom - 18);
    if (space < 140) {
      dock.classList.add("ml-dock-cover");
      panel.style.maxHeight = "";
    } else {
      dock.classList.remove("ml-dock-cover");
      panel.style.maxHeight = `${space}px`;
    }
  };

  const syncFrame = () => {
    syncLift();
    syncPanelBounds();
    syncReserve();
  };

  syncFrame();
  requestAnimationFrame(syncFrame);
  window.addEventListener("resize", syncFrame, { passive: true });
  window.addEventListener("scroll", () => requestAnimationFrame(syncFrame), { passive: true });
  const banner = document.getElementById("cookie-banner");
  if (banner && window.MutationObserver) {
    const watch = new MutationObserver(syncFrame);
    watch.observe(banner, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
  }
  desktopMq.addEventListener("change", () => {
    if (scrim && panel && !panel.hidden) scrim.hidden = desktopMq.matches;
    syncFrame();
  });
})();
