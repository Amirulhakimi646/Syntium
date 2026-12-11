// ProtectLah prototype: shared header/footer, demo data and per-page behaviour.
// Nothing is sent anywhere. New claims live in sessionStorage for this tab only.

(function () {
  "use strict";

  const page = document.body.dataset.page;
  const root = document.body.dataset.root || "."; // path from this page to the site root

  // ---------- Dates ----------

  const DAY = 24 * 60 * 60 * 1000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysFromToday = (n) => new Date(today.getTime() + n * DAY);
  const formatDate = (d) =>
    d.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });

  const COVER_DAYS = 60;

  // ---------- Demo data (fictional products and shops) ----------

  const PRODUCTS = {
    sunscreen: {
      name: "Daylight Veil Sunscreen SPF 40, 50 ml",
      shop: "Kilau Beauty",
      image: "images/products/sunscreen.svg",
      boughtDaysAgo: 3,
    },
    moisturiser: {
      name: "Cloud Barrier Moisturising Cream, 340 g",
      shop: "Sihat Pharmacy",
      image: "images/products/moisturiser.svg",
      boughtDaysAgo: 20,
    },
    lipstick: {
      name: "Velvet Matte Lipstick, shade 196",
      shop: "Kilau Beauty",
      image: "images/products/lipstick.svg",
      boughtDaysAgo: 41,
    },
    protein: {
      name: "Plant Protein Drink Mix, 700 g",
      shop: "Sihat Pharmacy",
      image: "images/products/protein.svg",
      boughtDaysAgo: 34,
    },
  };

  const PROBLEMS = {
    inflammation: "Skin inflammation",
    allergy: "Allergic reaction",
    ingestion: "Illness after eating or drinking it",
    defect: "Product faulty or damaged",
  };

  const SEED_CLAIMS = [
    { product: "lipstick", problem: "allergy", status: "approved", filedDaysAgo: 30 },
    { product: "protein", problem: "ingestion", status: "review", filedDaysAgo: 6 },
  ];

  const coveredUntil = (p) => daysFromToday(-p.boughtDaysAgo + COVER_DAYS);
  const img = (path) => `${root}/${path}`;

  // ---------- Storage (may be unavailable, e.g. in some private modes) ----------

  const store = {
    get(key, fallback) {
      try {
        const raw = sessionStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        sessionStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        /* demo still works for the current page */
      }
    },
  };

  const allClaims = () =>
    store.get("pl-claims", []).concat(SEED_CLAIMS).sort((a, b) => a.filedDaysAgo - b.filedDaysAgo);

  // ---------- Shared chrome ----------

  const SHIELD = `
    <svg class="brand-mark" viewBox="0 0 28 32" aria-hidden="true">
      <path d="M14 1.5 26 6v9.5c0 7.4-5 12.9-12 15-7-2.1-12-7.6-12-15V6z" fill="#FF9F6E" stroke="#1F1A3A" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="m8.5 16 4 4 7-8" fill="none" stroke="#1F1A3A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  function renderChrome() {
    const nav = [
      ["claims", "html/status.html", "My claims"],
      ["checkout", "html/payment.html", "Partner checkout"],
      ["home", "index.html", "About"],
    ];
    const current = { select: "claims", details: "claims", claims: "claims", checkout: "checkout", home: "home" }[page];

    const header = document.querySelector("[data-header]");
    if (header) {
      header.outerHTML = `
        <a class="skip-link" href="#main">Skip to content</a>
        <p class="demo-note">Prototype from a 24-hour hackathon. Nothing you enter is sent anywhere.
          <a href="https://github.com/Amirulhakimi646/Syntium">See the code</a></p>
        <header class="site-header">
          <div class="inner">
            <a class="brand" href="${root}/index.html">${SHIELD}ProtectLah</a>
            <nav class="site-nav" aria-label="Main">
              ${nav
                .map(([key, href, label]) =>
                  `<a href="${root}/${href}"${key === current ? ' aria-current="page"' : ""}>${label}</a>`)
                .join("")}
            </nav>
          </div>
        </header>`;
    }

    const footer = document.querySelector("[data-footer]");
    if (footer) {
      footer.outerHTML = `
        <footer class="site-footer">
          <div class="inner">
            <span>ProtectLah: built at the Hackinsan hackathon, 2024.</span>
            <span>Fictional shops and products, for demonstration only.</span>
          </div>
        </footer>`;
    }
  }

  // The protection stamp used on the checkout and the landing page
  function stampSVG() {
    return `
      <svg viewBox="0 0 92 104" aria-hidden="true">
        <path d="M46 3 88 18v33c0 25-17 43-42 50C21 94 4 76 4 51V18z" fill="#FF9F6E" stroke="#1F1A3A" stroke-width="3" stroke-linejoin="round"/>
        <path d="M46 13 78 25v26c0 19-13 33-32 39C27 84 14 70 14 51V25z" fill="none" stroke="#1F1A3A" stroke-width="1.5" stroke-dasharray="3 4"/>
      </svg>`;
  }
  document.querySelectorAll("[data-stamp]").forEach((el) => {
    el.insertAdjacentHTML("afterbegin", stampSVG());
  });

  // ---------- Landing ----------

  function initHome() {
    const until = document.querySelector("[data-hero-until]");
    if (until) until.textContent = formatDate(coveredUntil(PRODUCTS.sunscreen));
  }

  // ---------- Partner checkout ----------

  function initCheckout() {
    const PRICE = 186.0;
    const PROTECTION_RATE = 0.0281; // RM5.23 on RM186, as in the original prototype
    const qty = document.getElementById("qty");
    const addon = document.getElementById("addon-check");
    const addonCard = document.querySelector(".addon");
    const lineTotal = document.getElementById("line-total");
    const subtotal = document.getElementById("subtotal");
    const protection = document.getElementById("protection");
    const protectionRow = document.querySelectorAll("[data-protection-row]");
    const total = document.getElementById("total");
    const instalments = document.getElementById("instalments");
    const addonPrice = document.getElementById("addon-price");
    const rm = (n) => `RM${n.toFixed(2)}`;

    function update() {
      const q = Math.max(1, Math.min(10, parseInt(qty.value, 10) || 1));
      const items = PRICE * q;
      const cover = Math.round(items * PROTECTION_RATE * 100) / 100;
      const sum = items + (addon.checked ? cover : 0);
      lineTotal.textContent = rm(items);
      subtotal.textContent = rm(items);
      addonPrice.textContent = rm(cover);
      protection.textContent = rm(cover);
      protectionRow.forEach((el) => (el.hidden = !addon.checked));
      total.textContent = rm(sum);
      instalments.textContent = `or 3 monthly payments of ${rm(sum / 3)}`;
      addonCard.classList.toggle("on", addon.checked);
    }

    qty.addEventListener("input", update);
    addon.addEventListener("change", update);
    update();

    const dialog = document.getElementById("learn-more");
    document.getElementById("open-learn-more").addEventListener("click", (e) => {
      e.preventDefault();
      dialog.showModal();
    });
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });

    document.querySelector("[data-cover-days]").textContent = COVER_DAYS;

    const placed = document.getElementById("order-placed");
    document.getElementById("place-order").addEventListener("click", () => {
      placed.innerHTML = addon.checked
        ? `<strong>Order placed.</strong><p>Your sunscreen is protected until ${formatDate(daysFromToday(COVER_DAYS))}.
           If it causes a reaction, <a href="status.html">file a claim with ProtectLah</a>.</p>`
        : `<strong>Order placed.</strong><p>You didn't add protection this time. You can still
           <a href="#addon">add it</a> before your parcel ships.</p>`;
      placed.hidden = false;
      placed.focus();
    });
  }

  // ---------- Login ----------

  function initLogin() {
    const tabs = document.querySelectorAll('[role="tab"]');
    const panels = document.querySelectorAll('[role="tabpanel"]');
    function select(tab) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => (p.hidden = p.id !== tab.getAttribute("aria-controls")));
    }
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const next = tabs[(Array.from(tabs).indexOf(tab) + 1) % tabs.length];
          select(next);
          next.focus();
        }
      });
    });
    if (location.hash === "#create") select(tabs[1]);

    document.querySelectorAll("form[data-auth]").forEach((form) =>
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        location.href = "html/status.html";
      })
    );
  }

  // ---------- Claims dashboard ----------

  function initClaims() {
    const claims = allClaims();
    const list = document.getElementById("claim-list");
    list.innerHTML = claims
      .map((c) => {
        const p = PRODUCTS[c.product];
        const label = c.status === "approved" ? "Approved" : "In review";
        return `
          <li class="claim-row">
            <img src="${img(p.image)}" alt="">
            <div>
              <h3>${p.name}</h3>
              <p class="meta">${PROBLEMS[c.problem]}. Filed ${formatDate(daysFromToday(-c.filedDaysAgo))}</p>
            </div>
            <span class="status ${c.status}">${label}</span>
          </li>`;
      })
      .join("");

    document.getElementById("count-review").textContent = claims.filter((c) => c.status === "review").length;
    document.getElementById("count-approved").textContent = claims.filter((c) => c.status === "approved").length;

    const covered = document.getElementById("covered-list");
    covered.innerHTML = ["sunscreen", "moisturiser"]
      .map((key) => {
        const p = PRODUCTS[key];
        return `
          <div class="covered">
            <img src="${img(p.image)}" alt="">
            <div>
              <h3>${p.name}</h3>
              <p class="meta">Bought at ${p.shop}. Covered until ${formatDate(coveredUntil(p))}</p>
            </div>
          </div>`;
      })
      .join("");

    if (new URLSearchParams(location.search).has("submitted")) {
      const flash = document.getElementById("flash");
      flash.hidden = false;
      flash.focus();
    }
  }

  // ---------- File a claim, step 1 ----------

  function initSelect() {
    const choices = document.getElementById("product-choices");
    choices.innerHTML = ["sunscreen", "moisturiser"]
      .map((key, i) => {
        const p = PRODUCTS[key];
        return `
          <div class="choice">
            <input type="radio" name="product" id="product-${key}" value="${key}"${i === 0 ? " required" : ""}>
            <label for="product-${key}">
              <img src="${img(p.image)}" alt="">
              <span>
                <strong>${p.name}</strong>
                <span class="meta">Bought at ${p.shop}<br>Covered until ${formatDate(coveredUntil(p))}</span>
              </span>
            </label>
          </div>`;
      })
      .join("");

    const draft = store.get("pl-draft", null);
    const form = document.getElementById("select-form");
    const next = document.getElementById("next");
    if (draft) {
      const radio = form.querySelector(`input[value="${draft.product}"]`);
      if (radio) radio.checked = true;
      form.problem.value = draft.problem;
    }
    const sync = () => {
      const chosen = form.querySelector('input[name="product"]:checked');
      next.disabled = !chosen;
    };
    form.addEventListener("change", sync);
    sync();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const chosen = form.querySelector('input[name="product"]:checked');
      if (!chosen) return;
      store.set("pl-draft", { product: chosen.value, problem: form.problem.value });
      location.href = "additional.html";
    });
  }

  // ---------- File a claim, step 2 ----------

  function initDetails() {
    const draft = store.get("pl-draft", null);
    if (!draft || !PRODUCTS[draft.product]) {
      location.replace("selection.html");
      return;
    }
    const p = PRODUCTS[draft.product];
    document.getElementById("claim-for").innerHTML = `
      <img src="${img(p.image)}" alt="">
      <div>
        <strong>${p.name}</strong>
        <p class="meta">${PROBLEMS[draft.problem]}. <a href="selection.html">Change</a></p>
      </div>`;

    const form = document.getElementById("details-form");
    const rules = {
      name: (v) => v.trim().length > 1 || "Enter your full name as it appears on your IC.",
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter an email address like name@example.com.",
      phone: (v) => /^\+?[0-9 -]{9,15}$/.test(v) || "Enter a Malaysian phone number, for example 012-345 6789.",
      description: (v) => v.trim().length >= 20 || "Describe what happened in at least 20 characters.",
      ic_copy: (_, el) => el.files.length > 0 || "Attach a copy of your IC so we can confirm who you are.",
    };

    function check(name) {
      const el = form.elements[name];
      const result = rules[name](el.value, el);
      const field = el.closest(".field");
      const msg = field.querySelector(".error-text");
      const ok = result === true;
      field.classList.toggle("invalid", !ok);
      el.setAttribute("aria-invalid", !ok);
      msg.textContent = ok ? "" : result;
      msg.hidden = ok;
      return ok;
    }

    Object.keys(rules).forEach((name) =>
      form.elements[name].addEventListener("blur", () => form.elements[name].value && check(name))
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const results = Object.keys(rules).map(check);
      const firstBad = Object.keys(rules)[results.indexOf(false)];
      if (firstBad) {
        form.elements[firstBad].focus();
        return;
      }
      const claims = store.get("pl-claims", []);
      claims.unshift({ product: draft.product, problem: draft.problem, status: "review", filedDaysAgo: 0 });
      store.set("pl-claims", claims);
      store.set("pl-draft", null);
      location.href = "status.html?submitted=1";
    });
  }

  renderChrome();
  ({ home: initHome, checkout: initCheckout, login: initLogin, claims: initClaims, select: initSelect, details: initDetails }[page] ||
    (() => {}))();
})();
