# Contact and Apply responsive success refinement

Live Vercel deployment: `dpl_DgonWVDBvWKKX7jjYMU3tgD8Unhf`, SHA `b3c0127f3f276b7b47a1ca2310cfd017e24a1994` (READY). Main rechecked at the same SHA. Tested implementation SHA: `8f2da4bc48db238f7a97fd8d15106e6f6e35facf`; working branch `fix/responsive-form-success-20261129`. The following evidence commit changes documentation only.

## Scope and defects

- FS-01, Contact and Apply: the success video used a -100px top margin even below 769px, crossing the clipped form shell. Smaller screens lost the top of the robot. Use 0px below 769px, -80px at 769–1100px, and retain -100px above 1100px.
- FS-02, tablet Contact success: focusing fields can scroll the overflow-hidden page shell independently of the window. After replacing the long form, that offset could remain and lift the video behind navigation. Focus the confirmation without automatic scrolling, then reset ancestor scroll offsets and the window.
- FS-03, Contact at 1024×1366: the shortened page brought the bottom sentinel within its 200px observer margin while already at the top. The header became fully transparent and translated -97px. Require the top sentinel to have been passed before hiding the header. Normal footer hiding remains active when actually scrolled.

All changes are within the requested fixes. Approved text, fonts, colors, video, blend/mask treatments and desktop 500px maximum media width are retained. No structural approval is needed. Existing form validation, request handlers and endpoint behavior were not changed.

## Evidence and measurements

[Before/after comparison](frontend/RESPONSIVE_QA/FORM_SUCCESS_20261129/comparison.jpg) · [All viewport screenshots](frontend/RESPONSIVE_QA/FORM_SUCCESS_20261129/screenshots.zip). The ZIP is organized by phase / route / device, including rotated views. Video is paused at the same one-second frame for comparable screenshots; it still animates normally in the product.

Positions are CSS pixels relative to the viewport; negative positions demonstrate retained scrolling. Header bottom is its visual bounding edge. A dash means no fresh before capture for that viewport; all after cases were measured.

| Route | Device | Viewport | Video top before → after | After video W×H | Header bottom after | Result |
|---|---|---|---|---|---|---|
| /contact | narrow | 320×568 | — → 123.00 | 248.00×139.50 | 77.00 | Pass |
| /apply | narrow | 320×568 | — → 123.00 | 248.00×139.50 | 77.00 | Pass |
| /contact | fold | 344×882 | — → 123.00 | 272.00×153.00 | 77.00 | Pass |
| /apply | fold | 344×882 | — → 123.00 | 272.00×153.00 | 77.00 | Pass |
| /contact | galaxy-s8 | 360×740 | — → 123.00 | 288.00×162.00 | 77.00 | Pass |
| /apply | galaxy-s8 | 360×740 | — → 123.00 | 288.00×162.00 | 77.00 | Pass |
| /contact | iphone-se | 375×667 | 23.00 → 123.00 | 303.00×170.44 | 77.00 | Pass |
| /apply | iphone-se | 375×667 | 23.00 → 143.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | iphone-12 | 390×844 | — → 123.00 | 318.00×178.88 | 77.00 | Pass |
| /apply | iphone-12 | 390×844 | — → 123.00 | 318.00×178.88 | 77.00 | Pass |
| /contact | pixel-3 | 393×786 | — → 123.00 | 321.00×180.56 | 77.00 | Pass |
| /apply | pixel-3 | 393×786 | — → 123.00 | 321.00×180.56 | 77.00 | Pass |
| /contact | pixel-7-s20 | 412×915 | — → 123.00 | 340.00×191.25 | 77.00 | Pass |
| /apply | pixel-7-s20 | 412×915 | — → 123.00 | 340.00×191.25 | 77.00 | Pass |
| /contact | iphone-xr | 414×896 | — → 123.00 | 342.00×192.38 | 77.00 | Pass |
| /apply | iphone-xr | 414×896 | — → 123.00 | 342.00×192.38 | 77.00 | Pass |
| /contact | iphone-14 | 430×932 | — → 123.00 | 358.00×201.38 | 77.00 | Pass |
| /apply | iphone-14 | 430×932 | — → 123.00 | 358.00×201.38 | 77.00 | Pass |
| /contact | duo | 540×720 | — → 143.00 | 468.00×263.25 | 97.00 | Pass |
| /apply | duo | 540×720 | — → 143.00 | 468.00×263.25 | 97.00 | Pass |
| /contact | ipad-mini | 768×1024 | -73.00 → 143.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | ipad-mini | 768×1024 | -45.00 → 120.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | ipad-air | 820×1180 | — → 141.19 | 500.00×281.25 | 97.00 | Pass |
| /apply | ipad-air | 820×1180 | — → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | ipad-pro | 1024×1366 | 84.00 → 104.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | ipad-pro | 1024×1366 | 132.00 → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | mini-landscape | 1024×768 | — → 104.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | mini-landscape | 1024×768 | — → 120.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | air-landscape | 1180×820 | — → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | air-landscape | 1180×820 | — → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | pro-landscape | 1366×1024 | — → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | pro-landscape | 1366×1024 | — → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | desktop-small | 1280×800 | — → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | desktop-small | 1280×800 | — → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | desktop | 1440×900 | 100.00 → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | desktop | 1440×900 | 42.00 → 100.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | desktop-wide | 1920×1080 | — → 107.19 | 500.00×281.25 | 97.00 | Pass |
| /apply | desktop-wide | 1920×1080 | — → 107.19 | 500.00×281.25 | 97.00 | Pass |
| /contact | break-767 | 767×1024 | — → 143.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | break-767 | 767×1024 | — → 143.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | break-769 | 769×1024 | — → 120.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | break-769 | 769×1024 | — → 120.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | break-1023 | 1023×1366 | — → 104.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | break-1023 | 1023×1366 | — → 152.00 | 500.00×281.25 | 97.00 | Pass |
| /contact | break-1025 | 1025×1366 | — → 104.00 | 500.00×281.25 | 97.00 | Pass |
| /apply | break-1025 | 1025×1366 | — → 152.00 | 500.00×281.25 | 97.00 | Pass |

For example, iPhone SE video top moves from 23px to 123px while preserving 303×170.44px media; the header ends at 77px. Mini Contact moves from -73px (scrolled/clipped) to 143px. Pro Contact shows its header again and places the 500×281.25px video at 104px. Desktop Contact remains at 100px with the same 500×281.25px video. Intrinsic 16:9 proportions are retained with width:100% and height:auto; no asset bytes or typography sizes changed.

## Exact affected files and selectors

- `frontend/src/components/shared/FormSuccessState.module.css`: `.videoWrapper` in max-width:768px and min-width:769px/max-width:1100px queries.
- `frontend/src/components/shared/FormSuccessState.jsx`: mount focus and scroll restoration effect shared by Contact and Apply.
- `frontend/src/components/layout/header/Header.jsx`: header animation condition now also requires `isScrolled`. No navigation layout changes.
- `frontend/scripts/verify-form-success.cjs`: repeatable local-only form submission, media/header bounds, menu, rotation, focus, reduced-motion and accessibility regression checks.
- `frontend/vercel.json`: disables automatic preview deployment for this review branch; preserves current main configuration.

## Validation

- `npm ci` passed. The offline attempt lacked one cached package; a normal install succeeded.
- Lint, TypeScript (`npx tsc --noEmit`), existing site/film-only tests, protected UI checks and production build passed.
- 46 normal-motion success cases: two routes × 23 distinct viewports. 412×915 covers both Pixel 7 and Galaxy S20 Ultra. Includes 320px, Fold 344px, Duo 540px, all requested phone/tablet sizes, all three iPad landscapes, three desktops, 767/769 and 1023/1025 boundary checks.
- Eight portrait-to-landscape success checks without reloading, including open/close mobile navigation.
- Six reduced-motion cases and four additional rotations; autoplay/loop remain disabled when reduced motion is requested.
- Six axe scans of the success content: zero violations. All final geometry checks passed: no video clipping by ancestors, header overlap, hidden header at page top, horizontal overflow or missing focus.
- Real UI form handlers were exercised with browser-intercepted HTTP 201 responses and synthetic files. All external traffic and other non-GET requests were blocked. No production submission, email or database operation was performed.
- Chromium touch/DPR emulation, not physical-device testing. WebKit was not tested.
- Live Contact layout inspected in a real browser; successful states were tested locally rather than submitted to production.

## Remaining decisions

Owner review and merge/deployment only. No merge, deployment, backend configuration, DNS or custom-domain change was performed. This focused report covers the two requested success screens, not a new site-wide redesign or performance audit.
