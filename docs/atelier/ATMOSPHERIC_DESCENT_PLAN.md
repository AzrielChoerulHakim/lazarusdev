# Atmospheric Descent Implementation Plan

> **For agentic workers:** Execute task by task; unchecked boxes are future work. This is planning only, not authorization to implement or deploy.

**Goal:** Resolve the exposed Writing Desk recess and make the exit into Closing feel like one continuous painted world.
**Architecture:** First measure and eliminate structural gaps. If a visual recess remains, extend the existing artwork with a depth-matched lower apron and a small scroll-linked cloud veil that hands off to Closing; reuse the current event-coalesced scheduler, no second pin, video decoder or renderer by default.
**Tech stack:** Existing HTML/CSS, native sticky, deterministic JavaScript progress, WebP painting layers, Playwright, Node 22.

## Global constraints
Keep approved desktop/portrait art, R19 deskCamera/deskBeat/printFrame and R20 travel; no change to other ACTs or the seven catalogue links. No revived demo routes or CTA tail. No strobe, random flashes, endless animation, generic gradient blur, scroll lock or duplicate progress source. Maintain static/no-JS/reduced-motion reading order. New work needs explicit implementation approval, current OS revision and branch head, updated canonical scroll/reference/execution records, source/visual release gates. Current desk asset budget <=300000 bytes, each <=200000; core <1200000 bytes. Measure actual remaining headroom before adding art; optimize/re-encode only with visual comparison, do not raise caps silently.

### Task 1 — Isolate the actual gap
Files: scripts/commercial-desk.mjs, assets/world/desk/desk.css, index.html (configurePrint, paintPrint).
- [ ] Capture stage and exit at 320x568, 320x720, 390x844, 430x932, 768x1024, 844x390, 1024x768, 1440x900. Sample offsets 0, .79, 1.25, 2.25, 3.25, 3.79, 3.8 and next section entry. Record desk pin, run, art plane projected lower corners, caption bounds, Closing top, innerHeight, visualViewport.height, computed lvh/svh delta.
- [ ] Distinguish DOM gap (unowned distance between sections) from painted recess (desk-tail visible beneath art in same pin). Add red assertions for a genuine gap >2 CSS px or uncovered required art region. Do not treat intentional caption breathing space as failure.
- [ ] Remove only genuine excess geometry; preserve all normalized camera phases, caption fit, current travel and stable viewport behavior. If short/large text fails fit, static natural flow remains. Run npm run check; npm run build; SITE_ORIGIN=http://127.0.0.1:4186/ node scripts/commercial-desk.mjs with source server. Commit only if independently verified.

### Task 2 — Author the visual continuation
Proposed assets: assets/world/desk/descent-desktop.webp, descent-mobile.webp (or single reusable transparent cloud plate if composition proves equivalent). Inspect actual approved art before creating assets. Use independently authored painterly cloud bank matching purple-indigo dusk, amber edge light and existing brushwork; no baked text/UI, no obvious tile seams, no extra decorative symbols. Desktop landscape and portrait mobile must meet at the calibrated apron edge and Closing's actual first frame. Prefer a matched apron extension if cloud art cannot be made continuous. Test coverage, color seam, caption contrast and asset budgets at each width. No image generation in this planning commit.

### Task 3 — Integrate reversible descent
Files: index.html (desk-world, paintPrint, update), assets/world/desk/desk.css, scripts/commercial-desk.mjs, scroll-plan.json, reference-engineering-plan.json.
- [ ] Derive a separate **exit interval** only if measurement proves necessary, recommended .45 of an existing travel unit; preserve the original 3.8 units and brochure endpoint. If extra interval authorized, set run length = pin height + (3.8 + exitUnits)*travel; compute travel from the same denominator. deskTimeline maps 0..3.8 as before and clamps brochure at p=1 after that. exitP=clamp((offset/travel-3.8)/exitUnits); no independent clock.
- [ ] Add one aria-hidden cloud layer with pointer-events:none inside the existing scene, not in front of essential captions. At exitP=0 exact current image; 0..0.35 veil rises from calibrated lower edge; .35.. .75 clouds deepen from existing palette to indigo; .75..1 transition to Closing entrance. If needed use two cropped textures with transform/opacity only. No flash by default; optional single subdued luminance change only after visual approval, never rapid/repeating. Reverse is exact same function of progress. Pause offscreen using existing paintPrint guard. No added listener, RAF, canvas or dependency; no opacity on essential content.
- [ ] No-JS, reduced-motion, short viewport and asset failure: static matching background in ordinary flow, no extra pinned scroll distance, no invisible content. Keep fallback art coverage; no blank spacer.
- [ ] Extend test sampling to exit endpoints and reverse, check exact preceding endpoint, no teleport, max 1 sticky and one scheduler, no blank band >2px, no overlap/overflow, contrast, native scroll, resize/address bar, keyboard, deep links, refresh mid-exit, image failure. Ensure visual preview never becomes clickable; Closing CTA remains reachable.

### Task 4 — Release evidence
Run actual source/build, Design OS plan/release gates, focused desk and broader commercial browser suite. Capture 320/390 each state plus 640/768/1024/1440, landscape, 200% text, no JS, reduced motion, keyboard/touch, reverse and restored scroll. Record source SHA, QA artifacts and observed outcomes, separate unrelated catalogue failures from descent regressions. Confirm budget and no continuous offscreen work. Only after visual review publish with task-specific authorization; non-forced rollback to pre-descent commit if layout/scroll regresses.

## Decisions not yet approved
Whether final exit uses painted apron only or clouds, whether an additional .45 interval is visually justified, and whether a single subdued light pulse is desirable. Recommendation: painted layers and reversible scroll only; do not use video unless measured visual gain outweighs bandwidth and seek complexity.
