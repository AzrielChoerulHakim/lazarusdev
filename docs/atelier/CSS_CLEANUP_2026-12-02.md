# Conservative CSS cleanup — 2 December 2026

Baseline a250b1c9de2f227d78b754584b3803da183d1d0b. Scope: studio.css and desain/atlas.css. Inspected landing, service, three QR pages, seven Atlas pages and their runtime JS (index and service inline, ascension.js, atlas.js, atlas-art.js). No stylesheet CSSOM mutation found. Removed obsolete selectors for hero-rates, config-live, lab-eyebrow, hero caption, miniature footer metadata, and study-kicker, keeping live members of mixed groups. Removed earlier identical declarations and overwritten mature literal values only within identical selector and media condition; kept function/variable/prefix fallbacks and all different responsive conditions. No global selector purging or formatting overhaul. All @font-face and keyframe declarations retained verbatim. Checked surviving rules are original ordered declaration subsets and all final exact-selector/condition/property/priority values remain unchanged for live selectors. HTML changes are stylesheet cache versions only. Runtime animation JS unchanged. Browser comparison and physical device checks remain unverified: public hostname is unavailable from the browser-test environment.

## Counts
```json
{
  "studio.css": {
    "beforeBytes": 76381,
    "afterBytes": 74058,
    "beforeRules": 880,
    "afterRules": 852,
    "unusedSelectorBranches": 24,
    "identicalDeclarations": 4,
    "overwrittenLiteralDeclarations": 15,
    "finalSelectorPropertyValues": 2717,
    "unchangedKeyframes": 5
  },
  "desain/atlas.css": {
    "beforeBytes": 18781,
    "afterBytes": 18350,
    "beforeRules": 252,
    "afterRules": 246,
    "unusedSelectorBranches": 3,
    "identicalDeclarations": 3,
    "overwrittenLiteralDeclarations": 10,
    "finalSelectorPropertyValues": 646,
    "unchangedKeyframes": 3
  }
}
```

## Removal evidence
```json
[
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".print-example",
    "context": [],
    "removed": "display:grid",
    "by": "block"
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates strong"
    ],
    "context": [
      "@media(max-width:380px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".closing-copy h2",
    "context": [],
    "removed": "max-width:none",
    "by": "13ch"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".closing-grid",
    "context": [
      "@media(max-width:640px)"
    ],
    "removed": "gap:15px",
    "by": "22px"
  },
  {
    "p": "studio.css",
    "kind": "identical",
    "selector": ".closing-art figcaption",
    "context": [],
    "removed": "flex-wrap:wrap",
    "by": "wrap"
  },
  {
    "p": "studio.css",
    "kind": "identical",
    "selector": ".closing-art figcaption",
    "context": [],
    "removed": "gap:8px",
    "by": "8px"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".closing-art figcaption",
    "context": [],
    "removed": "border-top:1px solid #ffffff26",
    "by": "1px solid #bcb0f638"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".closing",
    "context": [],
    "removed": "border-top:1px solid #ffffff20",
    "by": "0"
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".atlas-mini small"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".lab-header .lab-eyebrow"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".lab-eyebrow"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".exhibition-index .exhibit-character",
    "context": [
      "@media(max-width:640px)"
    ],
    "removed": "padding-left:0",
    "by": "8px"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".design-entry .design-frame",
    "context": [],
    "removed": "border:1px solid #211e3612",
    "by": "1px solid #211e361a"
  },
  {
    "p": "studio.css",
    "kind": "identical",
    "selector": ".immersion-world::before",
    "context": [],
    "removed": "background:radial-gradient(ellipse 55% 28% at 78% 15%,#4d406e85,transparent 75%),radial-gradient(ellipse 62% 40% at 27% 63%,#3d345b82,transparent 78%),linear-gradient(160deg,#211d36 0%,#151329 43%,#211a37 79%,#26203e 100%)",
    "by": "radial-gradient(ellipse 55% 28% at 78% 15%,#4d406e85,transparent 75%),radial-gradient(ellipse 62% 40% at 27% 63%,#3d345b82,transparent 78%),linear-gradient(160deg,#211d36 0%,#151329 43%,#211a37 79%,#26203e 100%)"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".design-frame",
    "context": [
      "@media(max-width:640px)"
    ],
    "removed": "border-radius:12px",
    "by": "8px"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".exhibition-index",
    "context": [
      "@media(max-width:640px)"
    ],
    "removed": "gap:6px 12px",
    "by": "8px"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".configuration-stage",
    "context": [],
    "removed": "border-radius:12px",
    "by": "6px"
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".config-live"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".exhibition-index",
    "context": [],
    "removed": "align-items:baseline",
    "by": "center"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".exhibition-index",
    "context": [],
    "removed": "gap:16px",
    "by": "12px"
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates>*"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "identical",
    "selector": ".finder-result .btn",
    "context": [
      "@media(max-width:640px)"
    ],
    "removed": "justify-self:start",
    "by": "start"
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates strong small"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates strong"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates span"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates p"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates a:nth-child(2)"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates>*"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-art figcaption"
    ],
    "context": [
      "@media(max-width:640px)"
    ]
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".finder-result",
    "context": [],
    "removed": "gap:12px",
    "by": "10px"
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".finder-layout",
    "context": [],
    "removed": "gap:22px",
    "by": "14px"
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates p"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates strong small"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates strong"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates span"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates a:hover"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates a:first-child"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates a"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates>*"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-rates"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "unused-selector",
    "removed": [
      ".hero-art figcaption"
    ],
    "context": []
  },
  {
    "p": "studio.css",
    "kind": "overwritten-literal",
    "selector": ".hero-copy h1",
    "context": [],
    "removed": "max-width:12ch",
    "by": "14ch"
  },
  {
    "p": "desain/atlas.css",
    "kind": "unused-selector",
    "removed": [
      ".night-copy .study-kicker"
    ],
    "context": [
      "@media(max-width:700px)"
    ]
  },
  {
    "p": "desain/atlas.css",
    "kind": "unused-selector",
    "removed": [
      ".night-copy .study-kicker"
    ],
    "context": []
  },
  {
    "p": "desain/atlas.css",
    "kind": "identical",
    "selector": ".sketch-blocks i",
    "context": [],
    "removed": "position:relative",
    "by": "relative"
  },
  {
    "p": "desain/atlas.css",
    "kind": "unused-selector",
    "removed": [
      ".study-kicker"
    ],
    "context": []
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".specimen",
    "context": [
      "@media(max-width:700px)"
    ],
    "removed": "padding:18px",
    "by": "16px"
  },
  {
    "p": "desain/atlas.css",
    "kind": "identical",
    "selector": ".route-steps li",
    "context": [
      "@media(max-width:700px)"
    ],
    "removed": "min-height:0",
    "by": "0"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".route-steps li",
    "context": [
      "@media(max-width:700px)"
    ],
    "removed": "padding:15px 0",
    "by": "15px 0 15px 35px"
  },
  {
    "p": "desain/atlas.css",
    "kind": "identical",
    "selector": ".route-stage",
    "context": [
      "@media(max-width:700px)"
    ],
    "removed": "position:static",
    "by": "static"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".sketch-target svg",
    "context": [],
    "removed": "overflow:visible",
    "by": "hidden"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".sketch-blocks i",
    "context": [],
    "removed": "background:#ccc2a9",
    "by": "#d3c6ad"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".night-aperture",
    "context": [],
    "removed": "background:#10192b",
    "by": "#0c1424"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".night-aperture",
    "context": [],
    "removed": "opacity:.45",
    "by": ".86"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": "[data-study=halfmile] .specimen",
    "context": [],
    "removed": "background:#28221f",
    "by": "#332821"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".route-steps li",
    "context": [],
    "removed": "min-height:180px",
    "by": "200px"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".route-stage",
    "context": [],
    "removed": "top:12px",
    "by": "18px"
  },
  {
    "p": "desain/atlas.css",
    "kind": "overwritten-literal",
    "selector": ".route-stage",
    "context": [],
    "removed": "background:#392f2d",
    "by": "#47342b"
  }
]
```
