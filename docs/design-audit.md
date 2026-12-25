# Copilot review validation — PR #24

Scope: the four unresolved comments on the existing redesign, starting at `29a7069521a230004d9bbdab20b5dffa974818ab`. No merge, new route, change to portfolio data, removed action or runtime dependency.

## Hallmark evidence

Pinned upstream Hallmark v2.0.0, commit `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`. See [DESIGN.md](../DESIGN.md) and `npm run design:audit`.

| Run | Floor FAIL | REFLEX | Notes |
| --- | ---: | ---: | --- |
| Original source inventory | 57 | 5 | Static source checks and inventory; initial render unavailable until Puppeteer was installed. |
| Intermediate production render | 17 | 1 | Measured focus ring 2.66:1 and action text 2.77:1 on default blue; hero exceeded the 1920 fold. |
| Corrected production render | 0 | 0 | 7 WARN, 6 NOTE; exit 0, links 5/5, fields 3/3, handlers 25/25 preserved. |

Changes stay in the existing system: token roles separated for a reproducible audit, locally loaded Geist only, Tailwind base focus ring and component-specific overrides, accessible shades of the five existing palette hues, reduced-motion handling and scoped GSAP teardown. No fabricated proof or new design claims. Render produced five screenshots at 1280×800, 1440×900, 1920×1080, full-page 1440 and full-page 375. The first run had no render tier, so these are not a mismatched screenshot comparison.

The remaining warnings concern repeated hover lift/shadow, glass backgrounds (header and modal overlays) and ellipsis typography. Notes concern existing copy density, section count/type scale and two padding values. Kept intentionally in this focused review repair rather than rewriting the complete portfolio: the warning/note counts are recorded, not presented as a complete WCAG or Lighthouse certification.

## Functional verification

- Locked-dependency install with `npm ci --ignore-scripts`, ESLint and TypeScript `tsc --noEmit`: passed. Final `npm run build`: compiled, types checked, six static pages generated.
- `npm run dev -- --hostname 127.0.0.1` using Turbopack: returned HTTP 200 after moving the token stylesheet import to the layout (the compiled CSS import order must work in both dev and production).
- Actual headless Chromium with Puppeteer Core, production server: [review smoke](../scripts/review-smoke.mjs) passed at 1280×800, 390×844 and 320×720. Tested loaded Geist, plain-button outline vs shared Button ring, keyboard-visible project link, responsive layout in light/dark mode, reduced-motion style removal and no page errors. Requests restricted to the local test server.
- Separate local temporary harness rendered the actual Portfolio component with synthetic props and measured `ScrollTrigger.getAll()`: 12 mounted → 0 unmounted → 12 remounted → 0 unmounted. No duplicated or leftover triggers; temporary route removed before final build.
- Static WCAG contrast calculation for both modes of all five palettes, across their background/card/muted/card-hover surfaces: accent minimum 4.88:1, dark minimum 5.71:1; all hover shades above 6.8:1. Actual rendered Hallmark result clears its focus/contrast floor findings.

No claim of Lighthouse 95+, real-device testing, external form submission, or exhaustive assistive-technology coverage. Local Hallmark screenshots and logs are ignored via `.gitignore`; audit and focused browser smoke commands are reproducible.
