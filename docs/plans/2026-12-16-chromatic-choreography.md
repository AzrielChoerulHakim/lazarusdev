# Chromatic Choreography Implementation Plan

> **For agentic workers:** Execute task-by-task; steps use checkbox (`- [ ]`) syntax. This is a proposal, not implemented enhancement.

**Goal:** Make Lazarus Dev feel like a living editorial exhibition, while customers can immediately understand price, inspect work, and order.
**Architecture:** Retain the existing sticky evidence exchange (Scroll Director S04, one dominant mechanism); animate the existing paper/showroom instead of creating additional pinned sections. Use one bounded supporting aperture reveal only if the visual study proves its value; no second scroll controller. Use real catalogue posters and existing demos as the visual evidence.
**Tech Stack:** Native HTML, CSS, JS, existing `assets/studio/scroll-director.js` and `showroom.js`; Chromium/Playwright; Lazarus Design OS.

## Global Constraints

Black × Fuchsia is fixed. Preserve logo/favicon geometry, Manrope/Georgia, copy, prices, order and seven independent demos; no new sections or decorative copy. Do not recolor standalone products. No WebGL library, autoplay film, scroll-jacking, cursor follower, or arbitrary glow. Reduced-motion, narrow/short viewport, no-JS, save-data fallbacks must remain useful. No live order or deployment without scope authorization. Maximum two high-salience mechanisms combined with Reference Atlas; record actual plans before motion edits.

## Release prerequisite (R48)

- [ ] Confirm corrected color/320px empty stage and CI against the corrected SHA. Keep historical WebGL/print checks in Git history; the current UI has no WebGL, physical print atlas, or closing video. Reconcile only real extant behavior; no skipped failure or retroactive certification.
- [ ] Run `npm run check`, `npm run build`, current commercial, scroll and print suites. Review snapshots and discrepancy logs, establish exact baseline SHA and update canonical `execution-plan.json`, `scroll-plan.json`, `reference-engineering-plan.json` as required by the OS. Any unresolved release blocker stops enhancement.

### Task R49: Chromatic restraint and responsive typographic rhythm

**Files:** Modify `studio.css` (edition hero, stage, spread, price and closing rules); test existing `scripts/commercial-covers.mjs`, proposed `scripts/choreography-browser.mjs`.
**Consumes:** Existing --paper, --surface, --midnight, --mint, --accent, --ink; current classes and real copy.
**Produces:** Role-defined surfaces, one accent per focal group, consistent reading rhythm; no new JS.

- [ ] Capture normal/hover/focus/selected desktop and 320/390 views. Add focused assertions for visible CTA, no clipping at 200% root text, no overflow and computed contrast >=4.5 for normal text (>=3 large text).
- [ ] Record failing contrast/clipping assertion or a documented visual difference (do not invent failure). Review hero hierarchy and product dominance before writing.
- [ ] Tune color only where action/state or real hierarchy warrants it; avoid all-pink typography and outlines of unchanged elements. Preserve each demonstration's original palette. Reserve lighter fuchsia for small text; dark on saturated fuchsia for primary actions. Keep hero title legible before first scroll.
- [ ] Run browser test plus `npm run check && npm run build`. Inspect 320/390/640/768/1024/1440 pixels, 844x390, text spacing and missing-font fallback. Commit this passing scope.

### Task R50: One continuous hero choreography

**Files:** Modify `assets/studio/scroll-director.js`, `studio.css`, `index.html` only if accessibility hook needs it; test `scripts/commercial-scroll-integrity.mjs`, `scripts/commercial-covers.mjs`.
**Consumes:** hero progress p in [0,1], current steps 0-.28/.28-.46/.46-.62/.62-.86/.86-1, --t/--exit, selected slug and manual/resume state.
**Produces:** A bounded stage visual state derived from the same progress sample, not another scroll engine.

- [ ] Extend the trace test for forward/reverse equal-position state, fast jumps, iframe lifecycle, manual selection, text/focus and geometry on resize. Capture before/after at cold start and each beat. Record actual baseline gaps.
- [ ] Use existing requestAnimationFrame scheduler. Introduce a single continuous easing envelope for typography and paper position; title remains readable until the evidence replaces it, no clipping or abrupt scale change. Keep proof state and product choice as source of truth; no motion on manual navigation beyond necessary feedback.
- [ ] If a supporting aperture reveal improves comparison, refine existing product clipPath only; cancel previous visual animation before a new transition and respect reduced-motion. Reject if it distracts from actual product or adds an extra high-salience mechanism. Pause when hidden/dialog open; retain static fallback.
- [ ] Run continuous scroll suite at 320,390,1440,2560, short landscape, rapid resize/reverse, deep links, keyboard anchor, no-JS and reduced motion. Zero page errors, no horizontal overflow, same slug at equal progress, no stale iframe, and no CTA blocked by opacity/inert. Inspect real frames before commit.

### Task R51: Living gallery (product-led editorial rhythm)

**Files:** Modify `studio.css`, `assets/studio/showroom.js` only if selection state needs it; test `scripts/commercial-covers.mjs`, proposed `scripts/choreography-browser.mjs`.
**Consumes:** Existing seven .design-entry records and #enlargement preview, official links, [data-fit], share and order handoff.
**Produces:** Existing gallery with responsive composition and deliberate selection feedback, no added pinned scroll system.

- [ ] Test seven distinct previews, keyboard/focus, touch, manual selection and deep links; selected poster must decode and retain aspect ratio; all seven links, share and cover interactions work.
- [ ] Adjust editorial spacing, selected entry visual role and enlargement transition. On desktop treat the existing preview as a page plate; on mobile use native vertical flow with full-width original poster. If R50 uses a supporting reveal here reuse its visual vocabulary rather than add parallax or scroll pinning. No automatic selection on hover alone for keyboard/touch.
- [ ] Check screenshots at 320/390 and desktop; preview should never overpower labels/actions or crop significant product content. Test dialog open/close, comparison, private local image, selecting design into order, and back navigation. Run print/offer tests; commit only passing scope.

### Task R52: Final integrated QA and visual decision

**Files:** canonical design/execution/scroll/reference records, `qa/anti-generic.json`, `qa/choreography/` (proposed evidence).
- [ ] Review each section in normal/reduced motion, 320/390 7 states, landscape, keyboard, touch, text resizing/spacing; source-bound artifacts and all twelve dimensions. No fake independence. Performance comparison in identical Chrome emulation: target no additional runtime dependency, <=10KB gzip added JS+CSS, no increase in poster bytes; inspect main-thread scheduling not merely a Lighthouse score.
- [ ] Execute Design OS plan and release gates with actual Git checkout and exact tested SHA. Confirm CI, no price/catalogue drift, no private input transmission, no live submission. Record rollback to pre-enhancement SHA. No production release claim unless required checks pass.
- [ ] Revert only failing enhancement if it cannot meet visual or performance criteria. Optional production smoke after separately authorized deployment.

## Pending product choices

The proposal assumes restraint over spectacle (no reactive pointer light or new WebGL). If owner wants a more maximal direction, decide before R50; do not stack it on top of the two-mechanism ceiling. Whether to publish directly to main and deploy the enhancement requires task-specific authorization.
