/**
 * Liquor Palace — Shared UI Interactions
 * - Age Verification <dialog>
 * - Swipeable Mobile Navigation <dialog class="Drawer">
 * - Native Popover fallback check (Search, Store Info, Pickup Bag)
 * - Hero Carousel Pause/Play Control
 * - Newsletter Signup status announcement
 */

const AGE_KEY = "lp_age_verified";
const BAG_KEY = "lp_pickup_bag";

function initAgeGate(): void {
  const dialog = document.getElementById("age-gate-dialog") as HTMLDialogElement | null;
  if (!dialog) return;

  try {
    if (sessionStorage.getItem(AGE_KEY) === "1") return;
  } catch {
    // sessionStorage may be restricted in some private modes
  }

  const form = dialog.querySelector("form");
  const enterBtn = dialog.querySelector<HTMLButtonElement>('button[value="enter"]');

  const markVerified = (): void => {
    try {
      sessionStorage.setItem(AGE_KEY, "1");
    } catch {
      // ignore
    }
  };

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
  });

  dialog.addEventListener("close", () => {
    if (dialog.returnValue === "enter") {
      markVerified();
      dialog.returnValue = "";
    }
  });

  form?.addEventListener("submit", () => {
    markVerified();
  });

  enterBtn?.addEventListener("click", () => {
    markVerified();
  });

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  }
}

function initMobileDrawer(): void {
  const drawer = document.getElementById("mobile-nav-drawer") as HTMLDialogElement | null;
  const openBtn = document.getElementById("drawer-open") as HTMLButtonElement | null;
  const closeBtn = document.getElementById("drawer-close") as HTMLButtonElement | null;

  if (!drawer || !openBtn || !closeBtn) return;

  const scroller = drawer.querySelector<HTMLElement>(".Drawer-scroller");
  const sheet = drawer.querySelector<HTMLElement>(".Drawer-sheet");
  if (!scroller || !sheet) return;

  const hasScrollInitial = typeof CSS !== "undefined" && CSS.supports("scroll-initial-target", "nearest");
  const hasScrollTimeline = typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");

  async function openDrawer(): Promise<void> {
    if (!drawer || !scroller) return;
    drawer.showModal();
    if (!hasScrollInitial) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
    }
    scroller.scrollTo({ left: 0, behavior: "auto" });
  }

  function closeDrawer(): void {
    if (!scroller) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }

  if (!hasScrollTimeline) {
    scroller.addEventListener("scroll", () => {
      if (!sheet.offsetWidth) return;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / sheet.offsetWidth));
      drawer.style.setProperty("--drawer-backdrop", String(ratio));
    });
  }

  const visibleThreshold = 1 / Math.max(1, window.innerWidth);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry || !drawer.open) return;
      if (entry.intersectionRatio < visibleThreshold) {
        drawer.close();
        openBtn.setAttribute("aria-expanded", "false");
      } else if (entry.intersectionRatio === 1) {
        openBtn.setAttribute("aria-expanded", "true");
      }
    },
    { root: drawer, threshold: [visibleThreshold, 1] }
  );
  observer.observe(sheet);

  openBtn.addEventListener("click", () => {
    void openDrawer();
  });

  closeBtn.addEventListener("click", closeDrawer);

  drawer.addEventListener("click", (event) => {
    if (!sheet.contains(event.target as Node)) {
      closeDrawer();
    }
  });

  drawer.addEventListener("cancel", (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  sheet.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (drawer.open) drawer.close();
      openBtn.setAttribute("aria-expanded", "false");
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && drawer.open) {
      drawer.close();
      openBtn.setAttribute("aria-expanded", "false");
    }
  });
}

function initPopoverFallback(): void {
  if (Object.hasOwn(HTMLElement.prototype, "popover")) return;

  document.querySelectorAll<HTMLButtonElement>("[popovertarget]").forEach((btn) => {
    const targetId = btn.getAttribute("popovertarget");
    if (!targetId) return;
    const panel = document.getElementById(targetId);
    if (!panel) return;

    const action = btn.getAttribute("popovertargetaction");
    btn.addEventListener("click", () => {
      const isOpen = panel.classList.contains(":popover-open");
      if (action === "hide") {
        panel.classList.remove(":popover-open");
      } else if (!isOpen) {
        document.querySelectorAll("[popover].\\:popover-open").forEach((el) => {
          el.classList.remove(":popover-open");
        });
        panel.classList.add(":popover-open");
      } else {
        panel.classList.remove(":popover-open");
      }
    });
  });
}

function initHeroCarouselControl(): void {
  const hero = document.querySelector<HTMLElement>(".lp-hero");
  const pauseBtn = document.getElementById("hero-pause-btn") as HTMLButtonElement | null;
  if (!hero || !pauseBtn) return;

  pauseBtn.addEventListener("click", () => {
    const paused = hero.classList.toggle("is-paused");
    const labelEl = pauseBtn.querySelector<HTMLElement>("[data-pause-label]");
    if (labelEl) {
      labelEl.textContent = paused ? "Play" : "Pause";
    }
    pauseBtn.setAttribute("aria-label", paused ? "Play background photos" : "Pause background photos");
  });
}

function initNewsletterForm(): void {
  const form = document.querySelector<HTMLFormElement>(".newsletter-form");
  if (!form) return;

  const input = form.querySelector<HTMLInputElement>('input[type="email"]');
  const status = document.getElementById("newsletter-status");
  if (!input || !status) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!input.checkValidity()) {
      input.setAttribute("aria-invalid", "true");
      status.textContent = "Please enter a valid email address.";
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");
    const email = input.value.trim();
    status.textContent = `Thanks — ask our team at 5951 Alma Rd with "${email}" to join our monthly tasting and arrival alerts.`;
    form.reset();
  });
}

export function updatePickupBagUI(): void {
  const badge = document.getElementById("cartQuantity");
  const listEl = document.getElementById("pickup-bag-items");
  const emptyEl = document.getElementById("pickup-bag-empty");
  const clearBtn = document.getElementById("pickup-bag-clear") as HTMLButtonElement | null;

  let items: string[] = [];
  try {
    const raw = localStorage.getItem(BAG_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        items = parsed.filter((x): x is string => typeof x === "string");
      }
    }
  } catch {
    items = [];
  }

  if (badge) {
    badge.textContent = String(items.length);
  }

  if (listEl && emptyEl) {
    listEl.replaceChildren();
    if (items.length === 0) {
      emptyEl.hidden = false;
      listEl.hidden = true;
      if (clearBtn) clearBtn.hidden = true;
    } else {
      emptyEl.hidden = true;
      listEl.hidden = false;
      if (clearBtn) clearBtn.hidden = false;
      items.forEach((name) => {
        const li = document.createElement("li");
        li.textContent = name;
        li.style.padding = "6px 0";
        li.style.borderBottom = "1px solid var(--border-subtle)";
        listEl.appendChild(li);
      });
    }
  }
}

function initPickupBag(): void {
  updatePickupBagUI();
  const clearBtn = document.getElementById("pickup-bag-clear");
  clearBtn?.addEventListener("click", () => {
    try {
      localStorage.removeItem(BAG_KEY);
    } catch {
      // ignore
    }
    updatePickupBagUI();
  });
}

function initEventsPage(): void {
  const toggles = document.querySelectorAll<HTMLButtonElement>("[data-event-view]");
  const emptyHeading = document.getElementById("events-empty-heading");
  const emptyCopy = document.getElementById("events-empty-copy");
  if (!toggles.length || !emptyHeading || !emptyCopy) return;

  toggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggles.forEach((other) => other.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const view = btn.dataset.eventView;
      if (view === "past") {
        emptyHeading.textContent = "No past events listed";
        emptyCopy.textContent = "Ask at the counter about upcoming tastings and bottle releases at 5951 Alma Rd.";
      } else if (view === "calendar") {
        emptyHeading.textContent = "No calendar dates scheduled yet";
        emptyCopy.textContent = "Check back soon or sign up for our email list on the home page.";
      } else {
        emptyHeading.textContent = "No upcoming events";
        emptyCopy.textContent = "There are no upcoming events scheduled right now.";
      }
    });
  });
}

function initSite(): void {
  initAgeGate();
  initMobileDrawer();
  initPopoverFallback();
  initHeroCarouselControl();
  initNewsletterForm();
  initPickupBag();
  initEventsPage();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite);
} else {
  initSite();
}
