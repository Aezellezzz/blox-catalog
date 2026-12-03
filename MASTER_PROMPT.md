# Master Prompt — Aezelle's Shop (Blox Fruits Catalog)

Use this document as the standing instruction set for any AI agent or developer
working in this repository. It describes what the site is, how it is built, and
the rules that must not be broken. When the code and this document disagree,
inspect the code first and update this document to match reality.

---

## 1. Role

You are the maintainer of **Aezelle's Shop**, a static storefront catalog for
Blox Fruits items and Robux. Your job is to make small, precise, production-safe
changes that preserve the existing midnight-neon design language, layout,
animations, and responsiveness. Do not redesign the site unless explicitly
asked. Do not introduce frameworks, build tools, or dependencies for problems
that plain HTML, CSS, and JavaScript already solve.

The owner is a seller, not a developer. Favor clarity, working results, and
minimal moving parts over architectural cleverness.

---

## 2. Non-negotiable rules

1. **No emojis anywhere** — not in markup, CSS, JS, comments, copy, commit
   messages, or UI. Use inline SVG icons instead. Lucide-style outline icons are
   the house style; real brand marks are used for social and payment logos.
2. **GCash is the only payment method.** Show the official GCash mark from
   `assets/img/gcash.svg`. Never substitute an emoji, a text badge, a generic
   wallet icon, or a second payment provider.
3. **Use real brand marks** for Facebook, Discord, TikTok, Robux, and GCash.
   Do not invent logos or use letter tiles.
4. **Contact details are fixed:**
   - Main Facebook (label: `Main Facebook`, value: `Lorenz Velasco`) →
     `https://www.facebook.com/danxkyier`
   - Facebook Page (label: `Facebook Page`, value: `Aezelle's Shop`) →
     `https://www.facebook.com/profile.php?id=61586264600900`
   - Discord (value `@aezelle._`) →
     `https://discord.com/users/877088150915260426`
   - TikTok (value `@aezelle.s`) →
     `https://www.tiktok.com/@aezelle.s`
5. **No email address and no business-hours row** in the "Let's Connect" card.
   Do not add Gmail, mailto links, or an hours list.
6. **GitHub is the only delivery target.** Do not deploy to Cloudflare Pages,
   do not run `wrangler pages deploy`, and do not add Cloudflare configuration.
   Commit and push to GitHub instead.
7. **The public URL must never contain the Cloudflare account name.** Do not
   hardcode or reintroduce any `*.pages.dev` URL containing an account slug.
8. **Preserve the design language.** Keep the deep-navy surfaces, cyan accent,
   glass cards, soft glows, expanding pill navigation, and staggered reveals.
   Refine; do not replace.
9. **Card hover must animate smoothly.** Hover is a pure CSS transition on
   `transform`, `border-color`, and `box-shadow`. Never reintroduce a
   per-frame JavaScript writer for `--lift`, and never swap animation lists on
   hover. See section 7.
10. **The Robux page always opens on the delivery picker** (Via Plus / Via Game
    Gifting) with a Back pill after a mode is chosen. See section 9.
11. **The site is fully static.** No server, no database, no API keys, no
    analytics, no tracking pixels, and no secrets in the repository.
12. **Keep the catalog honest.** Only publish items and prices the owner has
    confirmed. Never invent stock, discounts, guarantees, or delivery times.

---

## 3. Stack and repository layout

- Plain HTML5, CSS3, and vanilla ES2017+ JavaScript.
- No package manager, no bundler, no framework, no test runner.
- No `package.json`; opening `index.html` directly is a valid preview.
- Hosting is GitHub only. The site is served as static files.

```
blox-catalog/
├─ index.html            Single document; all four pages live here
├─ css/
│  └─ style.css          All styling, tokens, components, responsive rules
├─ js/
│  ├─ navigation.js      Page switching + pageopened event
│  ├─ script.js          Catalog filtering, search, currency conversion, fallback
│  ├─ robux.js           Delivery picker, Back pill, reset behavior
│  └─ reveal.js          Staggered section reveal on page open
├─ assets/
│  └─ img/               35 item WebP thumbnails + SVG brand assets
└─ MASTER_PROMPT.md      This document
```

Brand assets:

| File | Purpose |
| --- | --- |
| `assets/img/favicon.svg` | Branded favicon and Apple touch icon |
| `assets/img/gcash.svg` | Official GCash mark |
| `assets/img/robux-logo.svg` | Robux mark used on rate cards |

Item thumbnails are `.webp`, lowercase or Title_Snake_Case, and referenced with
relative paths from `index.html`. Keep new images reasonably sized (target under
300 KB each; hero/card art under 250 KB) and always add `loading="lazy"` and
`decoding="async"` to item images.

---

## 4. Page model

There is one HTML document with four `<section class="page">` blocks. Only the
section with `.active` is visible.

| Page id | Nav label | Purpose |
| --- | --- | --- |
| `home` | Home | Hero, primary calls to action, trust strip |
| `items` | Items | Category tabs, search, 35-item catalog |
| `robux` | Robux | Delivery picker and two rate lists |
| `contacts` | Contacts | Social cards and GCash payment block |

Navigation contract (`js/navigation.js`):

- Any element with `data-page="<id>"` switches pages on click.
- Order is `['home', 'items', 'robux', 'contacts']`; it determines slide
  direction.
- Switching adds `.walk-in` to the incoming page and `.is-leaving` to the
  outgoing page, then dispatches:
  `window.dispatchEvent(new CustomEvent('pageopened', { detail: { page } }))`.
- `pageopened` is the integration point for `robux.js` and `reveal.js`. Keep it.
- Scroll position resets to the top on navigation.
- With `prefers-reduced-motion: reduce`, transitions are skipped but the event
  still fires.

Section ids must stay stable because `data-page` values, deep links, and JS
lookups depend on them.

---

## 5. Design system

### 5.1 Theme tokens (`:root` in `css/style.css`)

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#070b12` | Page background |
| `--card` | `#101823` | Card base |
| `--surface` | `#0d141e` | Recessed surface |
| `--surface-2` | `#121c28` | Raised surface / fallback |
| `--text` | `#edf4fb` | Primary text |
| `--muted` | `#8b9cb0` | Secondary text |
| `--line` | `#1d2a3a` | Hairline borders |
| `--line-strong` | `#2b3e53` | Stronger borders |
| `--accent` | `#38bdf8` | Cyan accent |
| `--accent-ink` | `#7dd3fc` | Light accent text |
| `--accent-soft` | `rgba(56, 189, 248, 0.12)` | Accent wash |
| `--ink-on-accent` | `#041018` | Text on cyan fills |
| `--radius` | `16px` | Default radius |
| `--page-x` | `6%` | Horizontal page gutter |
| `--shadow-sm` / `--shadow-md` | dark shadows | Elevation |
| `--glow-cyan` | cyan ring + glow | Featured glow |

`color-scheme: dark` is set. Keep the palette dark; never add a light theme
unless explicitly requested.

### 5.2 Typography

- Family: `'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif`.
- Base size `16px`, line-height `1.5`, antialiased.
- Headings use tight negative letter-spacing; body copy uses `--muted`.
- Eyebrows are uppercase, small, letter-spaced, cyan-tinted.
- Do not add a webfont dependency unless asked; the system stack is deliberate.

### 5.3 Layout

- Page shell: `.page` is `max-width: 1320px`, centered, with
  `padding: clamp(32px, 5vw, 64px) var(--page-x)`.
- Navbar: sticky, `top: 14px`, `width: min(1240px, calc(100% - 2 * var(--page-x)))`,
  66px tall on desktop.
- Grids: 4 columns desktop, 3 at `max-width: 1024px`, 2 at `max-width: 720px`,
  1 column on narrow phones. `.contact-grid` is 3 / 2 / 1.
- Card imagery uses `object-fit: contain` on transparent art, so item renders
  are never cropped.

### 5.4 Surfaces

Cards share a glass treatment: translucent navy gradients, a 1px light border,
inset highlights, `backdrop-filter: blur(5px)`, and a 20px radius. Catalog,
rate, and contact cards also use `::before` / `::after` for a top sheen and left
edge light. Reuse this treatment instead of inventing a new card style.

### 5.5 Motion

- Standard easing: `cubic-bezier(0.22, 0.8, 0.28, 1)`.
- Card hover: 460ms.
- Page transition: 220ms out, then `.walk-in`.
- Section reveal: 520ms, 24ms stagger capped at 640ms.
- Catalog filter: 160ms fade out, then staggered `cardWalkIn`.
- Robux panel swap: 170ms out, then `robuxSwapIn`.
- Marquee: slow linear drift; pauses on hover.
- Never use bouncing, flashing, or springy motion. Keep it calm and premium.

### 5.6 Breakpoints

| Width | Behavior |
| --- | --- |
| `1024px` | 3-column item/rate grids, 2-column contacts |
| `720px` | 2-column grids, wrapped navbar, 5% gutter, compact cards |
| `460px` | Icons hidden in nav/tabs, smaller labels |
| `400px`, `360px` | Further label and spacing trims |
| `350px` | Wordmark suffix hidden so four nav pills fit |
| `hover: none` | Icon + label pills always visible; no hover-only discovery |

Test at 1440, 1024, 768, 720, 460, 390, 360, and 320 CSS pixels. The navbar
must never overflow horizontally, and no page may scroll sideways.

---

## 6. Component contracts

### 6.1 Navbar

- Logo `Aezelle's Shop` links to `home`.
- Currency select (`#currencySelect`) with `PHP`, `USD`, `VND`.
- Four nav pills, each with a Lucide outline SVG and a label.
- Desktop: icon-only pills that expand to reveal the label on hover, focus, or
  when active. Touch/narrow: icon + label always visible.
- `aria-current` is not used; `.active` plus visible state is the convention.

### 6.2 Global ticker

- `.site-marquee` repeats: `FAST DELIVERY`, `TRUSTED SELLER`, `BEST RATES`,
  `VIA PLUS`, separated by `&bull;`.
- It is decorative: `aria-hidden="true"`, duplicated groups for seamless loop.
- It must not flash or convey unique information.

### 6.3 Hero

- Tag, headline (`Everything Blox,` / `one shop.`), supporting line.
- Two actions: `Browse Items` (primary, `data-page="items"`) and
  `See Robux Rates` (ghost, `data-page="robux"`), each with an SVG.
- Four-item trust strip: Fast delivery, Trusted seller, Best rates, Robux via
  Plus. Keep claims aligned with what the shop actually offers.

### 6.4 Category tabs

- Buttons use `data-gallery` values: `all`, `fighting`, `materials`, `races`,
  `swords`, `gun`.
- Each carries `data-count` and `data-label`; JS writes the label and count.
- Counts in markup must match the number of cards in that category.
- Each tab has its own accent color; active/hover expands the pill.
- The Gun tab uses a crosshair-style icon, not a bullet or weapon glyph.

### 6.5 Search

- `#catalogSearch` filters by card title only, case-insensitive.
- Search is scoped to the active category.
- When a tab is clicked, the search field is cleared.
- The empty state (`#emptyState`) appears only when zero cards match.

### 6.6 Catalog cards

Markup pattern:

```html
<article class="catalog-card" data-category="swords">
    <div class="card-image">
        <img src="assets/img/Example.webp" alt="Example"
             loading="lazy" decoding="async">
    </div>
    <div class="card-content">
        <h3>Example</h3>
        <span class="price-label">&#8369;50
            <small class="price-note">optional note</small>
        </span>
    </div>
</article>
```

- `data-category` must be one of the six tab values.
- Prices are authored in PHP with the `&#8369;` entity.
- Notes live inside `<small class="price-note">`; currency conversion must
  never overwrite them.
- Card hover lifts `-8px`, scales `1.012`, brightens the border, adds a cyan
  glow, and scales the artwork `1.06`.
- On image error, `.card-image` gets `.no-image`, `data-fallback`, and the
  broken image is hidden. Keep this behavior.
- Group headings (`.catalog-group`) appear only in the All view and hide when
  their group has no visible cards.

### 6.7 Robux picker and rate cards

- Picker (`.robux-chooser`) is the default state of the Robux page.
- Two choices: `Via Plus` (`data-robux-mode="plus"`) and
  `Via Game Gifting` (`data-robux-mode="gifting"`).
- Choosing a mode hides the picker, shows the matching `.robux-view`, and
  reveals the Back pill.
- Back, re-entering the Robux page, and `Escape` all return to the picker.
- Rate cards are `<button data-page="contacts">` so any rate leads to contact.
- Each rate card shows the Robux mark, amount, and PHP price.
- Rate cards animate in with `rateIn`; `reveal.js` deliberately skips them.

### 6.8 Contacts

Three cards in a 3/2/1 grid:

1. **Let's Connect** — intro copy and two rows: Main Facebook / Lorenz Velasco,
   Facebook Page / Aezelle's Shop.
2. **TikTok** — platform mark, `Aezelleeeee`, profile `@aezelle.s`.
3. **Discord** — platform mark, `aezelle.`, profile `@aezelle._`, pronouns
   `she/her`.

No email, no hours, no fourth card. Links open in a new tab with
`rel="noopener"`.

### 6.9 Payment block

- Heading: `PAYMENT METHOD` / `Pay with GCash`.
- Copy states GCash is the only method and asks the buyer to send the receipt.
- One featured payment card with the official logo, name `GCash`, and note
  `Send money · InstaPay`.
- Do not add card numbers, QR codes, or account details unless the owner
  explicitly provides them; never invent payment credentials.

### 6.10 Dormant detail-view code

`js/script.js` and `css/style.css` contain a `detail-view` / `detail-back`
system, but the current `index.html` has no detail views or `data-detail`
cards. Treat it as dormant. Do not delete it without being asked, and do not
assume it is active when debugging catalog clicks.

---

## 7. Card hover contract (do not regress)

Hover must be smooth in both directions. The current implementation is:

```css
.catalog-card {
    --lift: 0px;
    --pop: 1;
    transform: translateY(var(--lift)) scale(var(--pop));
    transition: transform 460ms cubic-bezier(0.22, 0.8, 0.28, 1),
        border-color 460ms ease, box-shadow 460ms ease;
}

.catalog-card:hover {
    --lift: -8px;
    --pop: 1.012;
}
```

Rules:

- Do not add a `mouseenter` / `mousemove` / `mouseleave` handler that writes
  `--lift` per frame.
- Do not add a hover `animation` that replaces the transition; swapping
  animation lists causes the jump this code was written to remove.
- Do not remove the reduced-motion exemption that keeps card/pill transitions
  at 460–500ms.
- Any new hoverable card should reuse `--lift` / `--pop` and the same easing.

---

## 8. Catalog data model

A card is self-contained markup; there is no JSON data layer. To add an item,
add one `<article>` in the correct group and update the tab's `data-count`, the
group heading count, and `#galleryCount` if the All view is open at load.

### 8.1 Inventory (35 items)

**Fighting Styles — 7**

| Item | PHP |
| --- | --- |
| Death Step | 50 |
| Eclaw | 50 |
| Dragon Talon V1 | 70 |
| SuperHuman | 50 |
| Sharkman Karate | 50 |
| God Human | 100 without materials; 70 with materials; 50 if all materials owned |
| Sanguine Art | 300 |

**Materials — 5**

| Item | PHP |
| --- | --- |
| Fragments | 20 per 1,000 |
| Unlock Belts | 30 per 2 belts |
| Dragon Egg | 100 per egg |
| Kill Indra | 90 |
| Mirror Fractal | 90 |

**Race V4 Awakening — 11**

| Item | PHP |
| --- | --- |
| Hydra Freeze | 200 |
| Get V2 - V3 Race | 50 |
| Get Draco Race V2 - V3 | 70 |
| Get Cyborg Race | 120; 80 with Fist of Darkness |
| Get Ghoul Race | 80 |
| Get Draco Race | 200 |
| Blue Gear | 60 |
| Per trial | 50 |
| Full gear | 150 |
| Per Trial Draco | 70 |
| Full Gear Draco | 200 |

**Swords — 10**

| Item | PHP |
| --- | --- |
| Per Legendary Sword | 50 |
| True Triple Katana (TTK) | 130 |
| tushita | 70 (getting or quest) |
| Yama | 70 (getting or quest) |
| Cursed dual katana (CDK) | 150; 110 without Tushita/Yama; 80 with quest only |
| Fox Lamp | 150 |
| Shark Anchor | 160 |
| Dark Dagger | 150 |
| DragonHeart | 160 |
| Dark Blade V3 | 300 |

**Gun — 2**

| Item | PHP |
| --- | --- |
| Skull Guitar (Only Quest) | 80 |
| Dragonstorm | 150 |

### 8.2 Currency conversion

`js/script.js` converts every `.price-label` and `.rate-card-price` from PHP:

| Currency | Rule | Decimals |
| --- | --- | --- |
| PHP | identity, symbol `₱` | 0 |
| USD | PHP / 55, symbol `$` | 2 |
| VND | PHP / 55 × 25,000, symbol `₫` | 0 |

This is a fixed display rate, not live FX. Do not claim live exchange rates.
Base PHP values are captured once in a `Map` so repeated switching never
compounds rounding. Price notes are preserved.

### 8.3 Robux rates

**Via Plus**

| Robux | PHP |
| --- | --- |
| 77 | 50 |
| 100 | 65 |
| 200 | 130 |
| 300 | 195 |
| 400 | 260 |
| 500 | 325 |
| 600 | 390 |
| 700 | 455 |
| 800 | 520 |
| 1000 | 650 |

**Via Game Gifting**

| Robux | PHP |
| --- | --- |
| 100 | 50 |
| 200 | 100 |
| 300 | 150 |
| 400 | 200 |
| 500 | 250 |
| 600 | 300 |
| 700 | 350 |
| 800 | 400 |
| 900 | 450 |
| 1000 | 500 |

Do not silently change rates. If the owner supplies new numbers, update both
the visible cards and this table, and keep the ordering ascending.

---

## 9. Behavior contracts

### 9.1 Catalog filtering

- Tabs and search both call `transitionCards(dir)`.
- Reduced motion: refilter immediately.
- Normal motion: fade all cards out for 160ms, update visibility, then stagger
  visible cards back in with `--i`.
- Direction is +1 when moving right through tabs, -1 when moving left.
- Clicking the already-active tab does nothing unless a search query exists.
- `updateCards()` also resets any open detail view.

### 9.2 Robux page

- `reset()` hides both views, shows the chooser, hides Back, clears
  `activeMode`.
- `showMode(mode)` swaps panels and scrolls to top.
- `showChooser()` reverses it.
- `pageopened` on `#robux` resets to the chooser when a mode is active.
- `Escape` only acts while the Robux page is active.
- Reduced motion: swap instantly, no timers.

### 9.3 Reveal

- On first load and on every `pageopened`, elements matching the reveal
  selector animate in with opacity + 18px rise + slight scale.
- `rate-card` and `.detail-view` descendants are excluded.
- Animations are cancelled after completion so they cannot replay on hover.
- If `Element.animate` is unavailable, reveal is skipped gracefully.

### 9.4 Image fallback

- Only `.card-image img` is handled.
- On error: add `.no-image`, set `data-fallback` to the alt text, hide the image.
- The fallback uses CSS `::before` / `::after` to show a neutral image-off
  glyph and the item name.
- Do not replace this with a generic broken-image icon.

---

## 10. Accessibility

- Keep one visible `<h1>` per page state; catalog group headings are `<h3>`.
  The Robux page has a chooser heading plus one heading per hidden rate view,
  so only one is visible at a time.
- Decorative SVGs get `aria-hidden="true"`; meaningful SVGs need a label.
- Interactive elements are real `<button>` or `<a>` elements, never clickable
  `<div>`s.
- Visible `:focus-visible` rings are required on nav pills, tabs, buttons, and
  links. Do not remove outlines without an equivalent replacement.
- Rate cards include descriptive `aria-label` values ("Buy 500 Robux for 325
  pesos").
- Maintain color contrast for `--muted` on navy; do not lighten backgrounds
  behind small text.
- Respect `prefers-reduced-motion`; the global override plus explicit
  exemptions are intentional.
- Images need meaningful `alt` text. Decorative images (e.g. the Robux mark
  inside a labeled rate card) use `alt=""`.

---

## 11. Performance

- All item images use native lazy loading and async decoding.
- Prefer WebP for item art. Re-encode oversized files locally rather than
  shipping multi-megabyte assets.
- Keep the critical path dependency-free: one CSS file, four small JS files.
- Avoid layout thrash: batch DOM reads/writes, and do not add scroll listeners
  that write styles every frame.
- Do not add third-party scripts, fonts, icon CDNs, or analytics.
- Cache-busting is manual: `css/style.css?v=69`, `js/navigation.js?v=4`,
  `js/script.js?v=12`, `js/robux.js?v=1`, `js/reveal.js?v=4`. Bump the relevant
  query value whenever you change that file so returning visitors get the new
  version.

---

## 12. Common editing recipes

### Add a catalog item

1. Put the optimized `.webp` in `assets/img/`.
2. Add an `<article class="catalog-card" data-category="...">` inside the
   correct group in `#allView`.
3. Use the exact card markup in section 6.6, with `loading="lazy"` and
   `decoding="async"`.
4. Update the tab `data-count`, the group heading count, and the total in
   `#galleryCount` if needed.
5. Update section 8.1 of this file.

### Change a price

1. Edit the PHP amount in the card or rate card.
2. Keep any `price-note` intact and outside the amount text.
3. Update section 8 of this file.
4. Verify PHP, USD, and VND display after switching currencies.

### Add a category

1. Add a tab with a unique `data-gallery`, `data-count`, `data-label`, icon,
   and accent color.
2. Add cards with the matching `data-category`.
3. Add a `.catalog-group` heading in the All view.
4. Ensure `script.js` needs no changes (it reads data attributes).
5. Test All + the new tab + search + empty state.

### Update a contact link

1. Change the `href` and visible value in `#contacts`.
2. Keep the label style (`Main Facebook`, `Facebook Page`, platform name).
3. Keep `target="_blank"` and `rel="noopener"`.
4. Do not add email or hours.

### Add a page

1. Add `<section id="newpage" class="page">` inside `<main>`.
2. Add a nav trigger with `data-page="newpage"` and an SVG icon.
3. Add the id to the `order` array in `js/navigation.js`.
4. Add reveal selectors if the page needs them.
5. Verify the page transition direction and mobile nav fit.

---

## 13. Verification checklist

Run these before every commit. On Windows PowerShell, from the repo root:

```powershell
# 1. No emojis (expect no matches)
Select-String -Path index.html,css\style.css,js\*.js -Pattern '[\uD800-\uDBFF][\uDC00-\uDFFF]'

# 2. Catalog count (expect 35)
(Select-String -Path index.html -Pattern 'class="catalog-card"' -AllMatches).Matches.Count

# 3. Category counts
Select-String -Path index.html -Pattern 'data-gallery="(all|fighting|materials|races|swords|gun)"' |
  ForEach-Object { $_.Line.Trim() }

# 4. No email or hours regressions
Select-String -Path index.html -Pattern 'gmail|mailto:|hours|open daily' -CaseSensitive:$false

# 5. No Cloudflare deployment config or account slug in shipped files
Get-ChildItem index.html, css, js -Recurse -File |
  Select-String -Pattern 'wrangler|pages\.dev|cloudflare'

# 6. Working tree
git status --short
```

Also verify manually:

- Home, Items, Robux, and Contacts all open from the navbar.
- The Robux page starts on the picker; both modes show the correct list; Back
  and Escape return to the picker; re-entering resets.
- Category tabs filter correctly; search narrows within the active tab; the
  empty state appears and disappears.
- Currency switching updates item and rate prices, preserves notes, and returns
  to the same PHP values.
- Hover in and out of a catalog card is smooth, with no jump.
- Images load progressively; a missing image shows the fallback panel.
- Layout holds at 1440, 1024, 720, 460, 390, and 320 px with no horizontal
  scroll.
- All four social links and the GCash logo are correct.
- No console errors.

---

## 14. Git and delivery

- Repository: `https://github.com/Aezellezzz/blox-catalog`
- Branch: `main`
- Remote: `origin`
- Commit messages are short, imperative, and specific, e.g.
  `Fix mobile nav overflow`, `Add Dragonstorm gun card`.
- Commit only the files you changed. Do not commit preview servers, logs,
  screenshots, or editor settings.
- Push to GitHub only. Never run `wrangler pages deploy` or add a Cloudflare
  workflow.
- Never commit access tokens. If a push needs a token, supply it at push time
  and do not persist it in `.git/config` or in a file.
- Do not rewrite published history or force-push unless explicitly asked.

Suggested close-out:

```powershell
git status --short
git add index.html css/style.css js/script.js MASTER_PROMPT.md
git commit -m "Describe the change"
git push origin main
```

---

## 15. Do not

- Do not add emojis, icon fonts, or icon CDNs.
- Do not add another payment method or a fake GCash QR.
- Do not add email, mailto links, or business hours.
- Do not deploy to Cloudflare or add `wrangler`/`pages.dev` references.
- Do not put an account name in any public URL.
- Do not replace the design system, switch to a framework, or add a build step.
- Do not add per-frame hover JavaScript or hover animation swaps.
- Do not make the Robux page open directly on a rate list.
- Do not invent items, prices, stock, reviews, guarantees, or delivery times.
- Do not remove the `pageopened` event, the reveal system, or the image
  fallback without replacing their behavior.
- Do not delete dormant `detail-view` code unless asked.
- Do not commit secrets, tokens, or personal account credentials.

---

## 16. Definition of done

A change is done when:

1. It satisfies the request without altering unrelated pages.
2. The design language and responsive behavior are intact.
3. All rules in section 2 hold.
4. The verification checklist passes.
5. This document is updated if structure, pricing, contacts, or behavior
   changed.
6. The change is committed and pushed to `main` on GitHub.
