# Lazarus Dev

Indonesian independent website studio. [Live catalogue](https://azrielchoerulhakim.github.io/lazarusdev/).

## Active site
- Root: visual showcase — Threshold identity, three-stage material storytelling, seven Atlas demonstrations, a scroll-driven print-to-digital QR transit and closing scene.
- `contoh/`: three fictional, reachable QR destinations (CV portfolio, business card, small-business brochure). The QR SVGs are local assets; payloads are the canonical GitHub Pages URLs. Each QR payload was decoded in isolation before integration; rendered scan and physical-device QA remain to be checked.
- `layanan.html`: portfolio and business pricing, add-on estimator, ordering process, terms, contact, design finder and WhatsApp order draft. Old root section fragments redirect here with JavaScript; normal navigation works without it.
- `desain/`: foreshore, halfmile, ninth-meridian, cullet, mode, pencil-sketch, orbit-timeline. Each uses native standalone HTML with shared Atlas scripts and styling.
- `assets/`: brand, Manrope font, on-demand Three.js and renderer. No legacy forest assets are shipped.

## Development
```sh
npm install
npm run dev
npm run check
npm run build
npm run preview
```
The dependency-free static build copies only production routes and assets into dist, verifies local links and enforces a 1.2 MB raw payload budget. GitHub Pages serves the equivalent static source from main; browser QA exercises the published source on mobile and desktop. Three.js preloads on the hero route and starts rendering without user input or an initialization timeout. The event-driven renderer retains its drawing buffer, does not detach the canvas on idle, and starts before other chapter configuration. The hero is WebGL-only at the owner's request; unsupported or failed GPU initialization leaves the original background, not a substitute illustration. Reduced-motion uses a stationary WebGL pose; other chapters retain their static fallbacks. WhatsApp opens a draft, never sends automatically. No physical-phone performance claim is made by CI.

## Retired work
The optional material playground was removed on 2 December 2026; all other animations and seven active studies remain. See [editorial audit](docs/atelier/EDITORIAL_AUDIT_2026-12-02.md).

At the owner's request, Storybook/Forest, its research and QA files, and seven superseded concept pages were removed from main. The complete prior tree remains available in [the archive branch](https://github.com/AzrielChoerulHakim/lazarusdev/tree/archive/pre-cleanup-2026-12-01) (commit `47844e24f1aeea9e3847816554629551105528bc`). Earlier atelier notes describe historical milestones, not current runtime requirements. See [cleanup record](docs/atelier/CLEANUP.md).
