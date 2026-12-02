import { updatePickupBagUI } from "./site-ui";

const BAG_KEY = "lp_pickup_bag";

const COLLECTION_LABELS: Record<string, string> = {
  "new-arrivals": "New Arrivals",
  "top-selling-spirits": "Top Selling Spirits",
  "top-selling-beer": "Top Selling Beer",
  "top-selling-rtd": "Top Selling Ready To Drink",
  "top-selling-wines": "Top Selling Wines",
  "44f3hmvmn79vl-top-selling-spirits": "Top Selling Spirits",
  "44f3hmvmn79tu-top-selling-wines": "Top Selling Wines",
  "44f3hmvmn79ye-top-selling-beer": "Top Selling Beer",
};

function addToPickupList(name: string): void {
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
  if (!items.includes(name)) {
    items.push(name);
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }
  updatePickupBagUI();
}

function initCatalog(): void {
  const grid = document.querySelector<HTMLElement>("[data-catalog-grid]");
  const emptyState = document.querySelector<HTMLElement>("[data-catalog-empty]");
  const chip = document.getElementById("active-filter-chip");
  const chipLabel = document.getElementById("active-filter-label");
  const clearBtn = document.getElementById("active-filter-clear");
  const sortSelect = document.getElementById("catalog-sort") as HTMLSelectElement | null;
  const checkBoxes = document.querySelectorAll<HTMLInputElement>("[data-filter-checkbox]");

  const params = new URLSearchParams(window.location.search);
  const querySearch = (params.get("search") ?? "").trim().toLowerCase();
  const queryCollection = (params.get("collections") ?? "").trim().toLowerCase();
  const queryCategory = (params.get("customCategoryPath") ?? "").trim().toLowerCase();

  checkBoxes.forEach((box) => {
    const val = box.value.toLowerCase();
    if (
      (queryCollection && COLLECTION_LABELS[queryCollection]?.toLowerCase() === val) ||
      (queryCategory && queryCategory.includes(val))
    ) {
      box.checked = true;
    }

    box.addEventListener("change", () => {
      filterAndRender();
    });
  });

  function filterAndRender(): void {
    const activeBoxes = Array.from(checkBoxes)
      .filter((b) => b.checked)
      .map((b) => ({
        type: b.dataset.filterType ?? "tag",
        value: b.value.toLowerCase(),
        label: b.closest("li")?.querySelector("label")?.textContent?.trim() || b.value,
      }));

    const labels: string[] = [];
    if (querySearch) labels.push(`"${params.get("search")}"`);
    if (queryCollection && COLLECTION_LABELS[queryCollection]) {
      const colLabel = COLLECTION_LABELS[queryCollection];
      if (!activeBoxes.some((b) => b.value === colLabel.toLowerCase())) {
        labels.push(colLabel);
      }
    }
    if (queryCategory) {
      const catPart = queryCategory.split(":").pop() ?? queryCategory;
      if (!activeBoxes.some((b) => b.value === catPart)) {
        labels.push(catPart.replaceAll("-", " "));
      }
    }
    activeBoxes.forEach((b) => {
      labels.push(b.label);
    });

    if (chip && chipLabel && clearBtn) {
      if (labels.length > 0) {
        chip.classList.add("filter-chip--active");
        chipLabel.textContent = labels.join(", ");
        clearBtn.hidden = false;
      } else {
        chip.classList.remove("filter-chip--active");
        chipLabel.textContent = "No filters applied";
        clearBtn.hidden = true;
      }
    }

    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-product-card]"));
    let visibleCount = 0;

    cards.forEach((card) => {
      const haystack = `${card.dataset.name ?? ""} ${card.dataset.category ?? ""} ${card.dataset.tags ?? ""} ${card.dataset.collections ?? ""}`.toLowerCase();
      const matchesSearch = !querySearch || haystack.includes(querySearch);
      const matchesCategory =
        !queryCategory || haystack.includes((queryCategory.split(":").pop() ?? "").replaceAll("-", " ")) || haystack.includes(queryCategory.split(":").pop() ?? "");
      const matchesBoxes =
        activeBoxes.length === 0 ||
        activeBoxes.some((b) => haystack.includes(b.value));

      const show = matchesSearch && matchesCategory && matchesBoxes;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    if (sortSelect) {
      const mode = sortSelect.value;
      const sorted = [...cards].sort((a, b) => {
        const nameA = (a.dataset.name ?? "").toLowerCase();
        const nameB = (b.dataset.name ?? "").toLowerCase();
        if (mode === "name-asc") return nameA.localeCompare(nameB);
        if (mode === "name-desc") return nameB.localeCompare(nameA);
        return Number(a.dataset.order ?? 0) - Number(b.dataset.order ?? 0);
      });
      sorted.forEach((c) => grid.appendChild(c));
    }
  }

  sortSelect?.addEventListener("change", filterAndRender);

  clearBtn?.addEventListener("click", () => {
    checkBoxes.forEach((b) => {
      b.checked = false;
    });
    if (window.location.search) {
      window.location.href = window.location.pathname;
      return;
    }
    filterAndRender();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-add-pickup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const itemName = btn.dataset.addPickup;
      if (!itemName) return;
      addToPickupList(itemName);
      btn.textContent = "Added to Pickup List";
      btn.setAttribute("disabled", "");
      window.setTimeout(() => {
        btn.textContent = "Add to Pickup List";
        btn.removeAttribute("disabled");
      }, 1600);
    });
  });

  filterAndRender();
  document.documentElement.classList.remove("is-filtering");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCatalog);
} else {
  initCatalog();
}
