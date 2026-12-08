# Marketplace baseline — historical record (freeze retired)

Owner directive, 8 December 2026: retire the marketplace source-tree equality freeze to permit authorized Lazarus environment development. The workflow `.github/workflows/marketplace-lock.yml` is removed. The historical baseline, recovery branch, and prior failed QA remain valid evidence, not an active development prohibition. Normal build, regression, security, deployment and Design OS gates remain unchanged. No new release certification or permission to force-push is implied.

## Historical record (6 December 2026; superseded governance, retained verbatim)

# Official marketplace baseline — HOLD

Owner designation: 6 December 2026.

- Canonical commercial repository: AzrielChoerulHakim/lazarusdev
- Default branch: main
- Baseline source SHA: `4449c6d469da5045dc083ef798000ec9453e7c85`
- Baseline source tree: `e7ad253c0d61d8332bf44354a8d6c35f7aea7999`
- Recovery snapshot: `baseline/official-marketplace-2026-12-06`
- Existing public site: https://azrielchoerulhakim.github.io/lazarusdev/
- Design/engineering authority: https://github.com/AzrielChoerulHakim/lazarus-design-os (agent skill system, not the marketplace)
- Status: baseline held; release readiness NOT verified.

## Protected baseline

Preserve the whole baseline tree, including landing-page Threshold identity, material storytelling, seven catalogue routes in their existing order (foreshore, halfmile, ninth-meridian, cullet, mode, pencil-sketch, orbit-timeline), layanan.html (pricing, add-ons, ordering, terms), QR examples under contoh/, shared styling, WebGL renderer, local assets, build and QA. Preserve founder anonymity and existing public content. Do not infer an approved new brand, marketplace payment scheme, account model, seller model, pricing or backend.

Only AGENTS.md, this document, and .github/workflows/marketplace-lock.yml are governance additions excluded from the baseline tree comparison. The CI hold checks baseline ancestry and exact content/path equality for everything else. This is a source-drift alarm, not a permission boundary: it cannot prevent administrators or direct pushes from changing the workflow or bypassing checks. The snapshot branch is not technically immutable. GitHub branch protection/rulesets, deployment permissions, and branch deletion protection must be configured separately by the repository owner. No archival, visibility change, forced update or production runtime change is authorized by this lock.

## Observed baseline verification

Design OS commit cacef5a60ecea38914084dce758e61fa4b8dc7f2: Verify Design OS succeeded (https://github.com/AzrielChoerulHakim/lazarus-design-os/actions/runs/47555745162).

Commercial CI on the baseline: https://github.com/AzrielChoerulHakim/lazarusdev/actions/runs/47274795398 — failed. Pinned scroll decision, source smoke and static production build passed. Cold-start hero and full responsive/cross-route browser regression failed with 30s waitForFunction timeouts at scripts/commercial-hero-startup.mjs:14 and scripts/commercial-browser.mjs:18. GitHub Pages deployment succeeded separately. Do not infer a root cause from timeouts alone; inspect actual startup states and expectations when reopening the bugfix scope. Physical-device, rendered QR scan and transaction flow remain unverified. Existing site is a service catalogue and WhatsApp ordering interface, not a verified end-to-end transactional marketplace.

## Unlock and promotion

Keep the recovery snapshot at its original SHA. For future development, obtain explicit owner authorization for named scope, use a development branch, reproduce existing failures before changing behavior, apply the current Design OS SOP, and verify relevant CI and actual rendered surfaces. Do not remove safeguards or mark failed tests as passing. A proposed new baseline is a separate owner-approved governance decision after evidence review. Update the lock intentionally to the new reviewed source SHA and create a new recovery snapshot, preserving the old one. Do not publish an unrelated deployment or payment flow. Until the owner reopens scope, no runtime change is permitted.

## Lock verification

The guard is intentionally read-only. It compares Git trees, not rendered quality. A synthetic local Git fixture confirmed governance-only changes pass, while runtime modifications, renames and deletions fail. The repository CI run must be observed separately. A green lock check is not a green commercial browser check.

## Owner-requested inspection publication (6 December 2026)

The owner reopened the scope for the two named existing enhancement branches and explicitly requested publication to main for inspection. See [source integration record](atelier/PRINT_MARKETPLACE_INTEGRATION_2026-12-06.md). The original baseline and hold workflow remain intact; runtime divergence is intentionally visible to CI. No replacement baseline or verified release is claimed.
