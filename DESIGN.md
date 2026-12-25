# DevFolio design rules

This is a refinement of the existing editorial portfolio, not a replacement of its data, navigation or CV generation. The system is derived from the actual source and Hallmark's floor, not an imported theme.

- Audience and action: potential collaborators or employers, able to inspect the portfolio and download a CV.
- Direction: editorial, warm neutral surfaces, one restrained accent (teal baseline CSS, Ocean Blue selected by default), a single locally bundled Geist variable font. Preserve theme selection and the site data rather than inventing proof or testimonials.
- Source of truth: `src/app/tokens.css` contains the baseline surfaces, borders, accents and shadows; `MultiThemeProvider` applies selected palette overrides. Tailwind maps semantic names to the same CSS variables. `src/app/globals.css` supplies the existing responsive display scale, cards, timeline, and navigation. Do not load an undeclared font.
- Keep the bento grid, responsive navigation, CV controls, route, section IDs, and form handlers. Plain sentence-case labels and a readable heading hierarchy; no decorative status metrics.
- Each theme uses a darker accent on light surfaces and a lighter accent on dark surfaces, with action text drawn from the theme background. Keyboard focus: the default `:focus-visible` outline belongs to Tailwind's base layer, so an explicit component ring can override it without double outlines. The ring uses an accessible shade of the active theme accent; hidden-on-hover project actions become visible on keyboard focus.
- Motion: GSAP effects are scoped to the owning component and reverted at unmount. Reduced-motion mode skips the GSAP reveal; CSS transitions and animation durations become negligible. Animate explicit color, transform, and opacity properties, not width or all properties.
- Use responsive minimum viewport-height units, explicit overflow handling and wrapped display headings. Do not silently remove information to satisfy a visual lint rule.

## Reproduce Hallmark (development only)

The official [Hallmark](https://github.com/Nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark) v2.0.0 audit is pinned to commit `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`. It is an external development tool; it is not bundled into the portfolio.

```bash
git clone https://github.com/Nutlope/hallmark.git ../hallmark
git -C ../hallmark checkout 04977e15f3dfd6ee4b74c887dac3eb52665d6c92
HALLMARK_DIR=../hallmark npm run design:audit
```

For render checks, install Puppeteer Core separately and configure its module path and Chrome executable using Hallmark's `HALLMARK_PUPPETEER` and `CHROME_PATH` environment variables, then start the portfolio and run:

```bash
HALLMARK_DIR=../hallmark npm run design:audit -- --render --url http://localhost:3000
```

The audit reports floor/reflex/warnings and exits nonzero on blocking findings. An audit run is not a WCAG certification or an assertion that Lighthouse scores exceed 95. Record remaining warnings and unverified gates rather than inventing results. Visual changes require the same route, theme, viewport and state for comparison.

With the browser tool variables set and a running local server, `REVIEW_URL=http://127.0.0.1:3000 npm run test:review` verifies keyboard focus, the local font, reduced motion and responsive light/dark views.

Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before releasing changes.
