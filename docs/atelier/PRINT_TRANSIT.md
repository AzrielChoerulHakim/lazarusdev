# Print Transit — S14 / Spatial Zoom Transit

Owner brief (2 Dec 2026): CV → zoom into QR → website, applied to three print-to-digital examples below the seven-study gallery. Reader job: understand the physical QR is a real entry point to the corresponding website, not a decorative badge.

The original physical object and destination preview share a bounded scene. The camera target is measured from the actual QR element on resize/font readiness, translates to center, then enlarges to a bounded size; a circular portal opens the corresponding website preview from the same point. Native vertical scroll supplies one normalized progress value, reversible with no timer, no forced wheel handling or new renderer. Actual demo links are always present in the copy, and the QR and website visual remain pointer-operable in their visible phases. No real customer claims, external images or reference code.

Desktop and sufficiently tall mobile use locally sticky shots. Narrow (≤350px), short (<620px), enlarged text or insufficient measured shot clearance, no-JS and reduced-motion use the original comparison layout without extra traversal. The existing RAF scheduler is reused. No WebGL/iframe added. The website preview is HTML artwork, not automatic redirection or live embedded browsing.

Selection: S14, sourced from Design OS docs/SCROLL_SYSTEMS.md and IMPLEMENTATION_RECIPES.md. Reject layered-card-stack (would obscure actual QR) and decorative parallax (does not demonstrate the link). Scope: landing print chapter; existing service route's S04/S02 selections remain intact. This is a new motion chapter on a site with existing scroll systems, so the original global two-mechanism recommendation is exceeded if counting every route together; no extra support mechanism added here.

QA: static regression includes finite bounded camera values, endpoint/reverse determinism, direct links and existing one-scheduler invariant. Browser screenshots, keyboard/touch, reduced-motion, scroll escape, 320/390/640/768/1024/1440, physical-phone scanning and performance remain not-tested at commit time. Do not label release visually approved. 
