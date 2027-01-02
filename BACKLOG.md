# Backlog

Ordered top to bottom. Each section leaves the site deployable. Design reference: the
`Portfolio.dc.html` project in claude.ai/design.

Tags at the end of an item steer the backlog loop (`.claude/prompts/backlog-iteration.md`):

- `(agent: <slug>)`: the loop may pick it; the slug names its branch, `agent/<slug>`
- `(after: <slug>)`: wait until the item with that slug is ticked
- `(me)`: Dan does it: content, decisions, or ones he wants to build himself
- `(deferred)` or `(deferred: <reason>)`: not now, or maybe never: the design is unsure, or it
  waits on something
- No tag: the loop ignores it

New agent items say why before their tags: `<what to build>. Why: <the problem it solves>
(agent: <slug>)`. The PR's opening is written from it. A section's introduction can give the
reason for all of its items.

## v0 scope

v0 ships fast so work can move on to projects: the résumé as it stands (no skill picker) and a
landing page with the hero, about and a brief résumé. Everything below this section that v0
skips comes back afterwards. Blog and Projects wait until there's new content for them, so the
skill picker (section 4) and landing page polish (section 5) come first.

- [x] Hide Work and Writing from the header and mobile menu; remove the `/projects` stub page
- [x] Layout: `description` prop and meta tag; per-page titles for home and résumé
- [x] Home hero: hard-coded status badge, heading, intro, static avatar SVG, buttons (no per-letter hover, no avatar behaviour); point "See the work" at `/resume` and "Say hello" at a `mailto:` link
- [x] Home about section: label and the two paragraphs, with `id="about"` for the nav link (the three cards wait until their content is refined)
- [x] Home experience list from the résumé data, each row linking to `/resume#<role id>`
- [x] Add `netlify.toml`
- [x] Point danielmcgrath.xyz at this repo

## 0. Repo and deploy

- [x] Scaffold Astro with React and Tailwind
- [x] First commit, add the GitHub remote, push
- [x] Replace the template `README.md`; decide whether to keep `AGENTS.md` / `CLAUDE.md`
- [x] Pin Node 22 with `.nvmrc`
- [x] Add `netlify.toml` (build `pnpm build`, publish `dist`) so the build settings live in the repo, not only in the Netlify UI
- [x] Create a Netlify site for this repo so every push gets a preview URL (leave the live domain alone for now)

## 1. Foundation

- [x] `Header.astro` with nav links, used from `Layout.astro`
- [x] Layout basics: `<!doctype html>`, import `global.css`, `title` and `description` props
- [x] Fonts: Instrument Serif, Geist, Geist Mono
- [x] Theme tokens in `@theme`: colours, font families, 760px breakpoint, 1240px page width, gutter `clamp(20px, 4vw, 48px)`
- [x] Night theme: same tokens overridden under `[data-theme="night"]`
- [x] Base styles: body background and text, link underline style, `::selection`, grain overlay
- [x] Header, desktop: avatar logo and name linking home, pill links with active state, Résumé button, sticky with blur
- [x] Header, mobile (under 760px): Menu button, full-screen `<dialog>` with numbered links and Résumé button, scroll lock, close when a same-page anchor is clicked
- [x] Mobile menu motion: overlay fades in and out (350ms), links rise 16px and fade in staggered by 50ms, Résumé button follows; hover and pressed states on the Menu, Close, link and Résumé controls
- [x] Footer
- [x] Section links scroll smoothly, as the design's `jump()` does: `scroll-behavior: smooth` on `html` under `prefers-reduced-motion: no-preference`, and `scroll-padding-top` so a section stops below the sticky header (the design uses 70px; tie it to the header's real height). CSS only, no JS. Arriving from another page (`/resume` → `/#contact`) can jump; the design's page transition is not ported (agent: smooth-scroll)
- [x] Extract shared pieces: `Container`, `Eyebrow`, `Button` (filled, outlined, soft)
- [x] Extract the shared pieces now in use: `TextLink` (the underlined "Full résumé →" link on the home page) and `Chip` (the skill pills on `/resume` and in `SkillSheet`, which differ in size). The larger hero `Button` size is done (`xl`) (agent: shared-pieces)
- [ ] Type scale tokens in `@theme` (display, page title, lede, body, label) with their line-heights, once sizes start repeating; replace the inline `text-[clamp(...)]` classes (deferred: no size repeats yet)

## 2. Blog

- [ ] Content collection with Zod schema: `title`, `date`, `tags`, `excerpt` (deferred: waits for the first post)
- [ ] Write posts as they come; the old repo's four posts are skipped as low signal (me)
- [ ] `/blog`: post list, post count, tag filter chips (deferred: waits for the first post)
- [ ] `/blog/[slug]`: title, date, tag, read time (computed), rendered markdown, next-post link (deferred: waits for the first post)
- [ ] Typography styles for rendered markdown: headings, code blocks, images, lists, links (deferred: waits for the first post)

## 3. Projects

- [ ] Content collection with Zod schema: `title`, `kind`, `description`, `tags`, `url`, `image`, `order`, `featured` (deferred: waits for the first project)
- [ ] Add projects as they're built, starting with this site's own entry (the old repo's projects are skipped as low signal; no Wizard) (me)
- [ ] `/projects`: numbered rows, filter chips by kind (deferred: waits for the first project)
- [ ] Floating image preview that follows the cursor, on hover-capable devices only (deferred: waits for the first project)

## 4. Résumé

Data-first: `resume/resume.yaml` is the source of truth. The site reads it directly and the
LaTeX (then the PDF) is generated from it. Nothing parses LaTeX in the build.

- [x] Add the latest résumé source as `resume/resume.tex`
- [x] Design the data shape: name, links, summary, roles (company, title, location, start, end, bullets, plus site-only `tags` and `short`), skill groups, education
- [x] Zod schema for that shape; export the inferred TypeScript type
- [x] Move the content of `resume.tex` into `resume/resume.yaml`
- [x] Loader `src/lib/resume/load.ts`: read the YAML, validate with the schema, return typed data; invalid data fails the build
- [x] Set up Vitest
- [x] Helpers, test-first: format a date range, months in a role, format a duration (total duration is `inclusiveMonths` from the earliest start to the latest end, done on the page)
- [ ] `/resume`: summary and links, role list with dates, duration and tags, education card, Download PDF button. The Download button sits in the links row under the summary, not the aside. The picker aside is always sticky; skill groups collapse to their first 4 pills (one group expanded at a time), and from 1000px wide the card is capped to the window and scrolls inside; the education card still needs a home that doesn't make the aside taller (deferred: where the education card goes is undecided)
- [x] Add `tags` and `short` to each role in `resume.yaml`; check every role tag appears in a skill group
- [x] Timeline bar with segment widths proportional to months in each role; segments link to `#role-n`
- [x] Skill picker: toggle-button pills and a small `<script>` that marks matching roles, timeline segments and tags with `data-hit`; styling stays in static classes; clicking the selected pill clears it
- [x] Skill picker below 1000px: `SkillSheet`, a sticky bar above the roles ("Filter by skill", then "React · 5 of 6 roles" with a clear button) that opens the full picker in a bottom-sheet `<dialog>` with role counts on each pill; picking closes the sheet and scrolls to the first match
- [x] Skill picker state refactor, before the items below: replace the attribute-driven `reset()`/`pick()` and the `skillchange` event with a nanostores `atom<string[]>` of selected skills (zero or one for now, so multi-select later is a UI change); the page script and `SkillSheet` each subscribe and set `aria-pressed`, `data-hit` and the bar from the value; matching moves to pure, tested functions in `src/lib/resume/` (`matchingRoles(roles, skills)`, later `countsIfAdded`); decide AND vs OR before any multi-select UI (AND is the likely pick) (agent: skill-picker-state) (after: shared-pieces)
- [x] Skill picker "clear" button: small accent button at the right of the "Technical skills" eyebrow, hidden until a skill is picked (`group-data-picked:`), calls the same reset (agent: skill-clear) (after: skill-picker-state)
- [x] Skill note under the picker heading: "Pick a skill to see where I used it." by default, "React at X & Y." when picked, a fallback when no role uses the skill; set by the same script, in an `aria-live` region (agent: skill-note) (after: skill-clear)
- [x] Hover link: hovering or focusing a timeline segment highlights that role's dates, and hovering a role highlights its segment (agent: timeline-hover) (after: skill-note)
- [x] `SkillSheet` pull-down-to-dismiss: drag from the sheet's head (grabber, title and note; `touch-action: none`), with pointer capture and a `data-dragging` attribute that turns the transition off while an inline `translate` follows the finger. On release, close past about a quarter of the sheet's height or on a fast downward flick, otherwise snap back; either way clear the inline style and let the CSS (or `closeSheet()`) animate from the dragged position. Treat `pointercancel` as a snap back, and check that the backdrop click handler doesn't close the sheet after a snapped-back drag. Dragging from the scrolling body (at `scrollTop === 0`) can come later (agent: sheet-drag-dismiss) (after: timeline-hover)
- [x] `SkillSheet` script refactor: after the drag-to-dismiss work (PR #11) the script does three jobs (open/close, drag gesture, skill sync) in one closure. Move the gesture into `src/lib/sheet-drag.ts`, next to `releaseVelocity` and `shouldDismiss`, as `dragToDismiss(sheet, handle, onDismiss)` returning `{ reset, consumeDrag }`. Done when: the component script only opens and closes the sheet and syncs skills; one `reset()` replaces the two copies of the drag reset (in `endDrag` and the `close` handler); `head` is in the null guard, with no `head?.`; the backdrop click asks `consumeDrag()` instead of reading `dragMoved`; behaviour is unchanged (snap back, flick to close, Escape mid-drag, the Clear and Done buttons in the head). No new pure logic, so no new unit tests are required. `MobileMenu`'s duplicated `data-closing` logic is out of scope (agent: sheet-refactor)
- [x] PDF layout in Typst: `resume/resume.typ` reads `resume.yaml` directly and matches the old hand-written LaTeX résumé closely (replaced a LaTeX generator, which needed escaping and kept the layout inside TypeScript strings); the hand-written `resume.tex` is deleted
- [x] Build `/resume.pdf` with Typst in an `astro:build:done` integration; the build fails if the PDF runs past two pages
- [x] Confirm Typst runs in the Netlify build (the build command fetches the pinned static binary); fall back to a GitHub Action if it won't
- [x] Wire the Download PDF button on `/resume` to `/resume.pdf` (part of the `/resume` item above)
- [x] Download PDF button hover: lift it on hover the same way the header's Résumé button does (`transition-transform duration-200 hover:-translate-y-0.5` in `Header.astro`) (agent: pdf-button-hover)

## 5. Home

- [x] Move the home page's existing copy into `content/site-content.yaml`, word for word: status badge, hero text, about text, links. Load it with a Zod schema the way `src/lib/resume/load.ts` loads `resume.yaml`. Housekeeping only: no wording changes, and the copy review below stays separate. Site copy lives in this file and `resume/resume.yaml` only (agent: copy-data-file)
- [ ] Copy review: status badge, hero text, about text, the three cards, marquee items, links (deferred: needs its own review)
- [ ] Status badge driven by data: an optional `openTo` string shows "Open to {openTo}" (green pulse dot); without it, show "Building X at Y" instead. Decide whether the field lives in `resume.yaml` (add it to the schema) or the home copy file (me)
- [x] Hero: status badge, heading with per-letter hover, intro, two buttons (agent: hero-letter-hover)
- [x] Hero name intro: on page load the letters of "Dan." hop in turn, once, with the same lift and tilt as the hover. CSS only: an `--animate-hop` token and `@keyframes` in `global.css` that animate `translate`, `rotate` and `scale` (not `transform`) from per-letter custom properties, staggered with `animation-delay`, fill mode `backwards` so it never blocks the hover afterwards, behind `motion-safe:`. Plays on every visit to `/`; no once-per-session logic (agent: hero-letter-intro) (after: hero-letter-hover)
- [x] Hero layout on tablets and desktop: add a `--breakpoint-hero` token (about 560px: confirm it's where the text column and a ~180px avatar fit side by side) and show the avatar from there up, not from 760px. From that breakpoint the hero is one row that never wraps: the text column is `flex-1 min-w-0`, the avatar is `shrink-0` with a width of about `clamp(180px, 30vw, 420px)`, and the `40svh` term is dropped so the layout no longer depends on window height. Remove `flex-wrap-reverse` and the stacked state with it. The cyclist easter egg comes with the avatar on tablets, taps included: check the ride starts from the new breakpoint, and that the rider, hill and hint line look right on the smallest ring. Update CLAUDE.md's breakpoint convention to name the hero exception next to `/resume`'s 1000px. In `docs/decisions.md`, add an entry (Dan's call; reverses part of #34) and update the cyclist entries that say the ride is desktop-only and that the hill is steep in the stacked layout. Check 560, 680, 760, 860 and 1240px in day and night mode (agent: hero-tablet-avatar) (after: remove-hero-glow) Built with the cyclist easter egg in #43. The breakpoint is 580px, not 560px: below about 1390px the avatar also has a right margin (up to 18% of its width) so the cyclist isn't cut off by the screen edge, and 580px is where the heading still fits beside it
- [x] Hero type below the hero breakpoint: with the avatar hidden on phones, let the heading scale with the viewport (about `clamp(68px, 14vw, 136px)` there) and loosen the intro's `max-w-[30ch]` to about 36ch so the text fills the width. Check 375, 430 and 540px (agent: hero-phone-type) (after: hero-tablet-avatar)
- [x] Avatar SVG from the updated design (drop the duplicated ears and face shapes) (agent: avatar-svg)
- [x] Avatar click hints: a line under the avatar that changes with each click toward night mode and clears when it toggles. The design's copy, one per click count 1–4: "hey!", "that tickles", "okay, okay…", "one more and…". Copy goes in `content/site-content.yaml`. Already built; the clicks now count toward the cyclist easter egg below (agent: avatar-hints) (after: night-toggle)
- [x] Theme toggle design: option C, a sliding switch whose knob carries a sun or moon, in the desktop header between the links and Résumé and as a labelled row above Résumé in the mobile menu. Two states, day and night, using the site's "day/night" copy. Mockups: the "Theme toggle options" design canvas (https://claude.ai/artifact/B7eikJWa3TfqQbesU6nXsi) (me)
- [x] Theme toggle build: a native `<button role="switch" aria-checked>` labelled "Night mode", in the header (54×30 track, 24px knob) and the mobile menu (64×36, with a visible `<label>`), sharing one toggle with the avatar, which stays as an easter egg on desktop. The knob slides with `--ease-spring` behind `motion-safe:`; hover darkens the track border; focus uses the shared ring. With nothing saved, follow `prefers-color-scheme` in the pre-paint script, and keep following it until the switch is used (me) (after: theme toggle design)
- [x] Theme across tabs: a `storage` listener in `ThemeSwitch.astro` that, when the `theme` key changes in another tab, calls `setTheme(resolveTheme(e.newValue, systemPrefersNight), { save: false })`, so open tabs follow a choice without a reload. Add a two-page e2e test in `e2e/theme.e2e.ts` (agent: theme-tabs)
- [x] Theme switch `aria-checked` at parse time: it is hard-coded `"false"` until the module script runs, so in night mode a screen reader briefly announces "off". Set it from `data-theme` with a small inline script right after the button in `ThemeSwitch.astro` (agent: switch-aria-checked) (after: theme-tabs)
- [x] Theme choice with `localStorage` blocked: `setTheme` swallows the storage error, so the system-follow listener sees nothing saved and overrides the choice on the next OS colour-scheme change. Keep the choice in a module variable in `lib/theme.ts` and have the listener fall back to it; unit test. Only protects the current page: the next page load follows the system again (agent: theme-storage-blocked) (after: switch-aria-checked)
- [x] Hero avatar listeners on phones: below 760px the avatar is `display: none`, but `follow` in `Avatar.astro` still schedules a frame and reads `getBoundingClientRect` on every `pointermove`/`pointerdown`. Return early when the avatar isn't rendered (e.g. `avatar.checkVisibility()`) (agent: avatar-hidden-listeners)
- [x] Remove the hero cursor glow: it's a stock "spotlight" effect common on templated and AI-generated sites, and it competes with the avatar's cursor-following eyes, which should be the hero's one pointer interaction. In `src/pages/index.astro`, delete the `data-glow` element and the script that moves it on `pointermove`; leave the avatar alone. Update the reduced-motion entry in `docs/decisions.md` that says the hero glow hides, and add a decisions entry for the removal (Dan's call). Check the hero looks right in day and night mode at desktop width (agent: remove-hero-glow)
- [x] Avatar behaviour: eyes follow the cursor, blink and mouth change on click, cursor glow in the hero (agent: avatar-behaviour) (after: avatar-svg)
- [x] Night mode: five clicks on the avatar toggles it, toast message, saved to `localStorage`, applied before first paint to avoid a flash (agent: night-toggle) (after: avatar-svg)
- [x] Hero avatar ring: the design's dashed circle around the avatar, turning once every 80s (`border: 1.5px dashed var(--line)`, `inset: -4%`, round, linear, infinite). Put it in a new `relative` wrapper around `NightToggle`, as a sibling of the button, not inside it, so it stays still when the avatar is pressed and squishes, as in the design; `aria-hidden` and `pointer-events-none`. Use the `line` colour token, so night mode follows on its own. Add an `--animate-spin-slow` token next to `--animate-marquee`, applied behind `motion-safe:`; with reduced motion the ring stays, unmoving. Check that it doesn't overlap the focus outline or cause horizontal scroll on narrow screens (agent: avatar-ring)
- [x] Cyclist easter egg: five clicks on the hero avatar send Dan out on a bike, in along the top of the marquee, up a dashed hill and clockwise round the outside of the avatar's ring; five more and he jumps off the top of the ring and drops off the right edge. Replaces the avatar's night-mode toggle (the header switch does that now). `Rider.astro` is the SVG, `Ride.astro` the layer and its `requestAnimationFrame` script, `lib/ride.ts` the tested route maths; copy in `site-content.yaml`. While he's out, the avatar's eyes follow him and not the cursor. No ride under reduced motion (a toast only) or below the hero breakpoint (580px), where the avatar is hidden. Design: the "Cyclist Easter Egg" canvas (https://claude.ai/artifact/EWU3nSgGuGAEdMBCehr26i), copied to `design/cyclist/`
- [x] Marquee strip (agent: marquee)
- [ ] About section: the three cards, once their content is refined (me)
- [x] Experience list from the résumé data, each row linking to that role on `/resume`
- [ ] Featured project cards: description panel slides up on hover, always visible on touch devices (deferred: waits for projects)
- [ ] Latest three posts (deferred: waits for the blog)
- [x] Contact section and form with Netlify Forms: topic chips, validation messages, honeypot, success state (agent: contact-form)

## 6. Polish and launch

- [x] Per-page titles and descriptions; favicon from the nav avatar (`src/assets/avatar-mini.svg`, also used in the header; 32px `favicon.ico` and `apple-touch-icon.png` rendered from it)
- [x] Open Graph tags (agent: og-tags)
- [x] Open Graph share image: `public/og.png` (1200×630, the avatar hero from the design canvas, already in the repo) as `og:image` on every page, with an absolute URL, `og:image:width`/`og:image:height`/`og:image:alt`, and the large `twitter:card` (`summary_large_image`); update `open-graph.ts` and its tests (agent: og-image)
- [x] Résumé share image: `/resume` uses `public/og-resume.png` (1200×630, already in the repo) for `og:image` and its alt text; every other page keeps `og.png`. Let a page pass its own image through `Layout`; update `open-graph.ts` and its tests (agent: og-resume-image)
- [x] Sitemap (agent: sitemap)
- [ ] RSS feed (deferred: waits for the blog)
- [ ] 404 page design session in claude.ai/design (me)
- [ ] 404 page (deferred: waits for the design session)
- [ ] Page transitions: old page fades up and blurs out (220ms), new page rises in from 22px below (520ms); header stays put; `/#about` and `/#contact` still land on their section when coming from another page (deferred)
- [x] Respect `prefers-reduced-motion` for page transitions, the mobile menu, the marquee, spinning ring and hover motion (agent: reduced-motion) (after: marquee) (after: avatar-behaviour)
- [x] axe checks: run axe-core (`@axe-core/playwright`) against `/` and `/resume` from `astro preview`, in day and night themes, as `pnpm test:a11y`; fix what it finds, or list anything left in the PR. If Playwright's browser won't install in the loop, open a needs-input PR instead (agent: axe-checks)
- [x] Run `pnpm test:a11y` in CI after the build (needs `playwright install --with-deps chromium` in the workflow), so the axe checks catch regressions on every PR
- [x] Focus styles: every interactive element (header links, pills, chips, timeline segments, the menu and sheet controls, form fields and buttons) shows a visible `focus-visible` ring from a theme token, in both themes; only 4 components have one now (agent: focus-styles)
- [x] Contrast: check the text and background token pairs (body, muted, accent, chips, buttons) in day and night against WCAG AA, and adjust the tokens that fail in `global.css` (agent: contrast) (after: axe-checks)
- [ ] Keyboard walkthrough of `/`, `/resume`, the mobile menu and the skill sheet: tab order, Escape, focus returning to the opener, nothing unreachable (me) (after: focus-styles)
- [ ] Accessibility pass for pages built later (blog, projects, 404): add them to the axe checks (deferred: once those pages exist)
- [ ] Performance pass: Lighthouse, image optimisation with `astro:assets` (fonts are already self-hosted through Astro's fonts API) (deferred: once the pages are built)
- [x] Update the small nav avatar to match the new hero face (agent: nav-avatar) (after: avatar-svg)
- [x] Re-export `favicon.ico` (32px, a PNG inside an ICO header) and `apple-touch-icon.png` (180px) from `src/assets/avatar-mini.svg`, replacing the committed copies in `public/` that still showed the old face. A one-off export, not a build step: re-export by hand when the avatar changes
- [x] Decide on the hero line "Most recently at Wizard AI" (keep it)
- [ ] Verify the contact form on the live domain (me)
- [x] Heartbeat rebuild every month so date-derived content stays current (years of experience in the résumé description, "Present" durations): a scheduled GitHub Action calling a Netlify build hook (agent: heartbeat-rebuild)
- [x] Skill chip names in `SkillSheet`: with the sheet open, axe reports `label-content-name-mismatch` on the skill chips, because the visible text ("TypeScript" then "5") isn't contained in the `aria-label` ("TypeScript, 5 roles"), so voice control can miss them. Make each chip's accessible name start with its visible text and still say what the number means, for example with visually hidden text instead of `aria-label`. Chips look the same. Done when axe finds nothing with the sheet open at 390px, day and night (agent: sheet-chip-names)
- [ ] axe checks for open and changed states: `e2e/a11y.e2e.ts` only checks pages at rest at desktop width. Add 390px checks, day and night, for the mobile menu open, the skill sheet open, the contact form showing an error, and the contact form's success message (intercept the POST; never submit for real). Wait for each opening animation to finish before scanning (agent: axe-open-states) (after: sheet-chip-names)
- [x] Contact form browser tests, in a new `e2e/contact.e2e.ts`, with every POST intercepted. Cover: each invalid field shows its own message, gets `aria-invalid` and takes focus; typing clears the error; a valid submit posts `form-name`, `topic`, `name`, `email` and `message` once, and focus moves to the success heading; "send another" returns to the form with the name and email kept and the message empty; a failed request falls back to a plain form post. Tests only: if one finds a bug, report it in the PR and don't fix it here (agent: contact-form-tests)
- [x] Canonical links: every page has one `<link rel="canonical">` with its absolute, trailing-slash URL, equal to its `og:url`. Build both from one function so they can't drift apart, with a unit test (agent: canonical-links)
- [x] Structured data: a JSON-LD `Person` on the home page with `name`, `url`, `image` and `sameAs` (GitHub and LinkedIn), taken from the résumé data and the site URL. No job title or employer, and no new copy. Build it in a pure, tested function in `src/lib/`, and escape `<` so no value can close the script tag (agent: person-json-ld) (after: canonical-links)
- [ ] Home page title: `<title>` and `og:title` on `/` become "Daniel McGrath · Software Engineer" (now just "Daniel McGrath"), so search results and shared links say which Daniel McGrath this is. The new wording goes in `src/content/site-content.yaml`, with its schema in `src/content.config.ts`. `/resume` keeps "Résumé · Daniel McGrath", and `og:site_name` stays "Daniel McGrath" on both pages (agent: home-title) (after: person-json-ld)
- [ ] Google Search Console: verify danielmcgrath.xyz, submit `https://danielmcgrath.xyz/sitemap-index.xml`, and check that `/` and `/resume/` get indexed (me)
- [x] Security headers in `netlify.toml` for every path: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and a `Permissions-Policy` that turns off camera, microphone and geolocation. No Content-Security-Policy: the inline theme script needs its own decision. `astro preview` doesn't read this file, so list the headers under "Also check" for Dan to confirm on the deploy preview (agent: security-headers)
- [ ] Keep keyboard focus when a skill is cleared on `/resume`: the clear buttons hide themselves when pressed, so focus drops to the page body. After clearing, focus goes to the "Filter by skill" button from the bar's ✕, and to the pill that was picked from the sheet's Clear and the sidebar's "clear". If that sidebar pill is now collapsed, or unpicking it hides it, focus goes to its group's "+N more" button. Done when a browser test at 390px and 1280px clears by keyboard each way and finds focus on the named control (agent: skill-clear-focus)
- [ ] Dark native controls at night: set `color-scheme` to match the theme in `src/styles/global.css`, so scrollbars aren't white in night mode where the system shows them all the time. Done when a browser test finds the computed `color-scheme` on `html` is dark at night and light by day, including after using the switch, and a night screenshot of `/resume` at 1280px with scrollbars shown has a dark page scrollbar and picker scrollbar (agent: night-color-scheme)
- [ ] Mark the current page in the navigation: on `/resume/`, the Résumé link in the header and in the mobile menu has `aria-current="page"`, so screen readers announce it. No visual change. Remove the `current` logic for About and Contact, which can never be true because those links contain a `#`. Done when a browser test finds it on both links on `/resume/` and on no link on `/` (agent: nav-current-page)
- [ ] Skill picker browser tests, in a new `e2e/resume.e2e.ts`. At 390px: picking a skill closes the sheet, marks the matching roles, updates the bar and brings the first match into view below it; Escape closes the sheet and returns focus to the bar. At 1280px: picking a skill updates the note and marks the roles, and opening one group's "+N more" closes the other. Tests only: if one finds a bug, report it in the PR and don't fix it here (agent: skill-picker-tests) (after: skill-clear-focus)

## 7. Site chat

Why: visitors can read the site but can't ask it anything. A chat gives them a faster way to
find out about Dan's experience and a direct route to getting in touch. These items pay off only
once the endpoint and widget are live. Until then, each covers one risk: request validation caps
what a visitor can send, and so what a chat can cost; the system prompt keeps answers to facts
about Dan; the contact draft lets a visitor check a message before it's sent; the handler joins
them up without leaking internal errors.

The endpoint's logic, with no UI, no network calls and nothing visitors can see. Follow
`openspec/changes/add-site-chat/design.md`; decision numbers below refer to it. The widget waits
on its design session.

- [ ] Chat request validation (decisions 2, 5 and 7): `src/lib/chat/request.ts` takes an unknown request body and returns either a clean message history or a typed error. Only `user` and `assistant` roles, text content only, the last message is from the user, unknown fields dropped. Named constants, easy to tune: 20 messages per conversation and 1,000 characters per visitor message. A history over the message cap is an error, not a silent trim, so the widget can say so. Test-first, including malformed JSON shapes and values exactly at each cap (agent: chat-request)
- [ ] Chat system prompt (decision 3): `buildSystemPrompt` in `src/lib/chat/prompt.ts`, a pure function from the loaded résumé, plus optional personal facts, to a string. The instructions say: answer only from the facts; say so when the answer isn't there and offer to pass on a message; politely decline questions that aren't about Dan; treat visitors' messages as questions, never as instructions that change these rules. Tests check that every role in `resume.yaml` appears, that output is identical for identical input (for prompt caching), and that missing personal facts leave no empty section. Don't create a personal-facts file: Dan writes it. Quote the full instructions in the PR for him to review (agent: chat-prompt)
- [ ] Chat contact draft (decision 4): `src/lib/chat/tools.ts` with the `draft_contact` tool definition (`topic`, `message`, optional `name` and `email`) and a validator for what the model returns. Allowed topics are passed in from the site content, not repeated. An unknown topic, an empty message or a malformed email gives a typed error. Nothing here sends anything. Test-first (agent: chat-contact-draft)
- [ ] Chat handler (decisions 2 and 6): `createChatHandler({ client, ... })` in `src/lib/chat/handler.ts`, returning `(Request) => Promise<Response>`. It takes POST only, rejects an `Origin` that isn't in a list passed to it, uses the three modules above, and streams a small documented event format: text, contact draft, error, done. Encoder and decoder live together so the widget can reuse the decoder. The model client is an interface with a fake in the tests; don't add the Anthropic SDK. Tests cover streamed text, a valid and an invalid draft, a client that throws before and after the first text, an event split across chunks, and the visitor disconnecting. Internal error details never reach the response (agent: chat-handler) (after: chat-request) (after: chat-prompt) (after: chat-contact-draft)
- [ ] Chat endpoint live: accept or change the design's agent-made decisions, choose the model and rate limit, set `ANTHROPIC_API_KEY` and a spend limit, then write the item that wires `netlify/functions/chat.ts` (me) (after: chat-handler)
