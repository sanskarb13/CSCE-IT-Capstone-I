# Liquor Palace — Design Direction

## Concept: "Welcome to the Palace" (Warm Paper, Deep Navy & Royal Gold)

Aligned directly with the live Liquor Palace storefront (`https://www.liquorpalacetx.com/`): a warm paper cream canvas (`#FBF8F1`) paired with tailored deep navy showcase panels (`#14213D` / `#0B1428`), crisp gold trim (`#C9A24A` / `#E3C478`), garnet section accents (`#8C2332`), and warm ivory (`#F7F2E7`) panels.

## Colour System

| Role | Hex | Usage |
|---|---|---|
| Paper | `#FBF8F1` | Outer page background & section spacing |
| Navy | `#14213D` | Main header, hero left panel, category tiles, Ranch Water panel, newsletter, Visit buttons |
| Deep Navy | `#0B1428` | Announcement bar, hero bottom gradient, diagonal bevel base, footer canvas, gold CTA text |
| Gold | `#C9A24A` | Primary CTA background, category card top borders, diagonal stripe, pills, badges, map frame |
| Light Gold | `#E3C478` | Announcement bar text, hero span `"the Palace."`, hover states, footer headings |
| Ivory | `#F7F2E7` | Primary light typography on navy, `/about/` left panel background, newsletter CTA |
| Garnet | `#8C2332` | Eyebrow labels (`"Palace Picks"`, `"Visit the Palace"`, `"Shop the Palace"`), header & footer accent stripes |
| Parchment Border | `#E3D6B6` | Section rules and white Visit card framing |

## Typography

- **Headings (`--head`)**: `"Bookman Old Style", "Superclarendon", "Bookman", Georgia, serif`
- **UI & Labels (`--label`)**: `"Seravek", "Inter", "Segoe UI", "Gill Sans", "Helvetica Neue", Arial, sans-serif`
- **Catalog & Shell**: `"Inter"` with metric-matched fallback (`Inter Fallback`) + system `ui-serif` headings (`0` layout shift).

## Layout & Components

1. **Age Verification Modal (`<dialog>`)**: Native top-layer modal confirming `21+` entry before browsing, remembered per session.
2. **Announcement Bar + Navy Navbar + Tri-Stripe Rule**:
   - Top bar: `Free in-store pickup ◆ Mon–Sat 10am–9pm ◆ 21+ with valid ID`
   - Crest logo (`logo-light.png/.webp`), 5 primary uppercase links (`Wine`, `Spirits`, `Beer`, `Ready to Drink`, `Mixers & More`), interactive Search / Store Info / Pickup List popovers, and a 4px gold/navy/garnet bottom sash.
   - Mobile (`<= 900px`): Swipeable `<dialog class="Drawer">` triggered by the `Menu` button.
3. **Hero Carousel Split (`44% / 56%`)**: Left navy copy with `Shop Spirits` / `Shop Wine` CTAs and right 3-photo crossfade with diagonal navy/garnet/gold edge overlay and accessible Pause/Play toggle.
4. **"Find your bottle" (`3×2` Category Grid)**: Dark navy cards with zoom hover photos, gold divider rules, and rounded subcategory pill links (`Whiskey`, `Tequila`, `Cabernet`, `IPA`, `Seltzers`, `Tonic`, etc.); collapses to `2×3` compact cards on mobile.
5. **Palace Picks Editorial Dividers**: `The Spirits Shelf`, `The Wine Room`, and `Cold Beer` headers linking to full catalog pages.
6. **"Ranch Water, the Palace way"**: Full-bleed image split paired with a `2×2` recipe card and quick category links.
7. **Visit the Palace & Newsletter**: White bordered visit card with 2×2 `<dl>` grid (`5951 Alma Rd, McKinney, TX 75070`, `Mon–Sat 10am–9pm`), floating hours badge over store photo, and `"Join the court"` email signup banner.
8. **Grounded Footer**: Garnet/gold sash, centered `♛` crown divider, 3-column info + embedded Google Map, and legal links.
