# Studio homepage review

Base d519abc3b351e540ff931e176c4ce7ccc634e230 · Design OS 63a835838d992b2fe6023638d55a13bfc55e169e

[Opening at desktop and phone sizes](opening.jpg) · [Tour, work, catalogue, pricing and closing](sections.jpg)

The homepage pairs client material with the corresponding example. Proof uses the Halfmile photograph crop, the Orbit Timeline demo identity and Roti Sore bakery assets. The original pleated mesh is a pre-rendered WebP. The existing native scroll timeline controls its angle. The gallery keeps the seven existing directions and keyboard precedence. Motionin and CTA Gallery were discovery references only. No third-party templates or prompts were imported.

## Observed locally

- npm run check passed catalogue sync and 7,834,368 price combinations. npm run build passed on the GitHub file subset downloaded for QA.
- scripts/commercial-scroll-integrity.mjs ran on local HTTP with the Chromium executable path adjusted in the temporary runner. Chromium 158 emulated 320x720, 390x844, 430x932, 640x900, 768x1024, 844x390, 1024x768, 1366x768, 1440x900 and 1920x1080. The short landscape layout uses static flow. Checks include reduced motion, JS off, manual override, reverse scroll and conditional touch and keyboard cases.
- Additional local checks covered comparison, price disclosures, menu escape and document overflow with 200% root type and increased spacing. Narrow price rows wrap above the amount. Visual review caught the footer clipping text and a cropped Halfmile heading during the hold.

## Limits

Git metadata was unavailable in the downloaded file set. Official execution gates could not verify the checkout. No full visual audit certification, physical-device, non-Chromium, production, remote link availability or field performance signoff. Rollback by reverting the containing commit.
