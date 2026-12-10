# Baseline environmental continuity — observed before candidate
- Repository: AzrielChoerulHakim/lazarusdev
- Source: fdcf30f8a66d7a3d8b0997c049310fb1f4efeea6; Design OS: cacef5a60ecea38914084dce758e61fa4b8dc7f2.
- Continuous scroll regression: https://github.com/AzrielChoerulHakim/lazarusdev/actions/runs/48494610492 — completed success at 320x720, 390x844, 1440x900, 2560x1080. Jobs 148973679538 (390), 148973679575 (1440): actual logged contact JPEG decoded and visually inspected. EDGE_BLEND true; GALLERY_NO_VEIL zero failures in 39 samples each. Max actual Desk handoff delta approximately 0.383px at 390 and 0.413px at 1440.
- Observations: Hero stairs and Workshop arch meet in a hard horizontal cut; Workshop floor/portrait reading panel meets Gallery ceiling; Gallery reflective floor meets warm desk tabletop abruptly; Desk cloud bank meets Closing sky with a visibly straight tonal edge. These are visual discontinuities, not a claim that the baseline scroll engine fails.
- Commercial browser regression: https://github.com/AzrielChoerulHakim/lazarusdev/actions/runs/48494610498 — completed failure, catalogue job 148973679167, step 14 R41 Desk composition and motion regression. Exact failing assertion not isolated from returned log; inherited failure remains a blocker. Print artwork proposal QA 48494610528 succeeded.
- No local browser run: git ls-remote failed DNS in local container. Exact historical CI render proof was inspected through GitHub logs. No candidate evidence or release pass is implied.

## Baseline commercial failure isolated
Job 148973679167 step R41 Desk composition and motion regression times out after 30000ms at scripts/commercial-desk.mjs:49, waiting for data-cloud-live at the 390x844 final Desk state. This predates bridging; the candidate does not change this runtime lifecycle. Other baseline outcomes remain distinct. 

## First candidate observations (not R2 verification)
CI run 48517707476 jobs 149052013715, 149052013170 and 149052013620: actual focused A/B and continuous scroll steps passed, with zero geometry failures. Observed 1440 paired proof B01 34.5→9.6, B02 38.8→9.0, B03 40.3→8.7; B04 10.1→23.7 (unacceptable). Mobile 320x720 B01 32.5→10.0, B02 40.6→26.1, B03 41.6→10.6, B04 11.1→22.0. Short-static 320x568 B04 64.5→46.1 and landscape 844x390 25.5→12.3. Pixel metrics are mean adjacent RGB difference, not a measure of overall visual quality. The R2 revision responds to those observations and must be tested separately.
