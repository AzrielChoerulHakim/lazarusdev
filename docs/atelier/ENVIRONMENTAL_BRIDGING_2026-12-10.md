# Environmental Bridging — B01–B04 (2026-12-10)

Base fdcf30f8a66d7a3d8b0997c049310fb1f4efeea6; Design OS cacef5a60ecea38914084dce758e61fa4b8dc7f2. Owner-approved scoped visual revision. Source candidate is isolated on codex/environmental-bridging until QA and review; main is not advanced by this candidate. Original prior execution record archived.

## Master lock
Keep the Living / Surrealist Atelier: all existing artworks and 3D assets, type, copy, five sections, seven directions, camera, renderer, existing scrolling and interaction. No added scene, UI, text, assets, dependency or animation clock.

## Four independent treatments
- B01 Hero–Workshop: bounded matching warm directional light and violet-brown threshold on Hero lower artwork and Workshop document entry. Existing lantern state untouched. Workshop entry layer is only a shallow absolute area, not a viewport layer.
- B02 Workshop–Gallery: deep architectural tone at the Workshop lower document edge in enhanced desktop mode, incoming Gallery background edge under all text and exhibits. Omit outgoing layer in portrait and static modes; the actual mobile baseline has a reading panel near the lower edge. One original Gallery painting and no floating floor/veil.
- B03 Gallery–Desk: copper material shade at Gallery exit and Desk document entry; static fallback is behind content within the existing desk painting. Never attach to the projective plane or window. No camera/progress changes.
- B04 Desk–Closing: calibrate the existing single R41 edge toward the mauve cloud bank with a local radial and tonal gradient, alternate portrait tone. Keep the 92 px limit, poster/video, original cloud motion and media ownership.

Colors and band heights are preliminary calibrations informed by the exact baseline contact sheets (not numeric color samples). Candidate appearance requires screenshot review. No external visual reference or image transfer.

## Verification and release
R0: exact base CI continuous scroll passed 320/390/1440/2560. Actual 390/1440 contact sheets show abrupt painted edges. Existing commercial CI failed R41 Desk composition/motion (see baseline record). Local clone failed DNS, so the official executable plan gate could not be run before candidate construction; no release approval is claimed. The candidate workflows include the pinned OS gate, the existing full browser/scroll suites, and an additive real browser A/B test across 12 widths plus reduced-motion and no-JS on 390. A/B control restores the preceding edge styles only; freezes animation and hides video solely for the paired poster comparison. Existing live scroll tests are unchanged and run even if the focused test fails. It records actual adjacent pixel jumps, bounded layer geometry, viewport and section geometry, errors, and before/after evidence. Pixel-jump observations are not alone a visual-quality gate. No test removed. Branch trigger additions permit CI on the isolated candidate and retain the pinned OS revision.

Do not move main unless existing required checks and exact-source visual/mobile evidence pass, including anti-generic release audit. Separate inherited failures from introduced regressions. Physical-device and independent visual review limitations must be stated. Rollback: leave main at base or revert the integrated commit without force; no data changed.

## Candidate R2 — source-bound correction before release
First candidate 1e2dd5d8e6139864c6f63183c3b3822257aa3bab actual CI 48517707476: 320/1440/2560 groups passed geometry and forward/reverse checks. B01–B03 reduce measured adjacent-row RGB discontinuity at all nine observed viewports. B04 did not meet the artistic/metric intent: e.g. 1440x900 10.1→23.7 and 320x720 11.1→22.0; 320x568 and 844x390 static improved. Actual 1440 paired images show the brighter edge makes a visible band. Preserve the original near-edge R41 tone for enhanced and ordinary static layouts, add only a localized soft reflection below the first boundary pixels, keep the measured warmer short-static fallback. Add a numeric non-regression guard (+1.5 RGB units max) and bounded pixel-difference tolerance. New exact-source CI and review required; prior successful tests do not certify R2. No change to cloud/video lifecycle or underlying artwork.

## R3 test harness correction
Local isolated Chromium reproduced that requestAnimationFrame/setTimeout page callbacks never resolve with JavaScript disabled; synchronous DevTools DOM insertion/evaluation, driver-side wait and screenshot succeed. Use those for the no-JS A/B test, keep all visual and numeric assertions. Existing commercial Desk test logs the actual run/pin/cloud geometry and visibility only on the inherited timeout, then rethrows the identical failure. No runtime or artwork change in R3.
