# Scroll Snap Folio Gallery

Original editorial graphic archive with a genuine native CSS scroll-snap gallery. Four independent variable-width plates, actual measured scroll offsets and local bookmark state.

![Original folio cover](site/art/cover.svg)

## Contents
- [Four original plates](#four-original-plates)
- [Run locally](#run-locally)
- [Native scroll geometry](#native-scroll-geometry)
- [Local interaction](#local-interaction)
- [Verification](#verification)
- [Provenance and scope](#provenance-and-scope)

## Four original plates

Six canonical routes plus custom 404. Four original illustrative vector works each link to the native snap gallery at an initial bookmarked plate.

| Plate | Width fraction of actual scrollport |
|---|---:|
| Fold | 72% |
| Grain | 56% |
| Panel | 84% |
| Edge | 65% |

The gallery is not a disguised incrementing counter or translated static card set. Actual scrollLeft and measured start offsets determine the nearest plate.

## Run locally

Runtime has no external dependencies. Serve site/ over HTTP or use the browser fixture's static project-subpath server.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

## Native scroll geometry

A horizontal flex scrollport has native scroll-snap-type:x mandatory, children scroll-snap-align:start, twelve-pixel gaps and zero inline scroll padding. Plate widths are percentages of actual scrollport. Ideal target positions [0, .72w+12, (0.72+0.56)w+24, (0.72+0.56+0.84)w+36]. A final inert flex spacer of calc(35%−12px) plus last gap fills the remaining width after the 65% final plate, making its start alignment reachable at max scroll. Browser layout can introduce fractional or rounded pixels.

The independent model calculates nearest target index by minimum absolute distance and resolves ties toward the earlier plate. Runtime reads measured target positions using each plate left relative to rail left plus actual scrollLeft. It does not replace native wheel, touch or keyboard scrolling, and does not initiate artificial snapping during scroll events. Previous and Next request the measured adjacent target through native scrollTo; CSS snap behavior remains owned by the browser. ResizeObserver remeasures on layout changes, with actual re-snapping left to CSS.

## Local interaction

Actual nearest plate, scrollLeft, measured start, distance and native progress of selected plate sequence update on scroll/resize. The nearest receipt can move during active scrolling. Bookmark stores the currently nearest plate as applied state. Return to bookmark clicks native scrollTo; Undo restores previous applied bookmark; Reset returns to first and clears history. Archive presets initialize the bookmark and request its native alignment. Native keyboard arrow focus and scrollbars remain available. Reduced-motion behavior requests instant navigation; CSS disables smooth scrolling under reduced motion. Bookmark data is in memory only.

```mermaid
flowchart LR
  U[Native scrolling or buttons] --> S[CSS snap scrollport]
  S --> G[Actual measured offsets]
  G --> N[Nearest model]
  N --> R[Progress and text receipts]
  N --> B[Local bookmark]
```

## Verification

- Pure model tests all 201 integer widths 280–1280 in five-pixel increments and 41 sampled positions each (8,241 states) against independent accumulated width and sorted nearest-distance oracle; tie, step bounds and invalid-width examples.
- Actual hosted Chromium fixture eight journeys at widths 320/390/768/1280 and two motion preferences. Inspect real scroll-snap CSS, scrollLeft, width proportions, 12px gaps, maximum scroll vs final target, actual measured offsets and selected nearest index, progress and receipts. Condition-based settle requires target alignment within subpixel tolerance and three stable animation frames. Test buttons/touch, bookmark/Restore/Undo/Reset, native keyboard and scrollBy, actual viewport resize and CSS re-snap, archive, artwork, strict document-fit checks, 404 and page errors.
- Pinned Pages deployment after model and browser tests, independent CodeQL with full source extraction.

## Provenance and scope

Independently authored original code, graphic plates and fictional text. W3C CSS Scroll Snap Level1 is conceptual reference. Public Framer Quadro Studio listing informs broad editorial gallery hierarchy, not copied implementation or artwork. No client claims, proprietary media, external scroll library, uploads, analytics, storage or real data. Native scroll physics vary by browser; no identical animation promise. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md), [CONTRIBUTING](CONTRIBUTING.md).
