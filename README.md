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
- Actual hosted Chromium fixture eight journeys at widths 320/390/768/1280 and two motion preferences. Inspect real scroll-snap CSS, scrollLeft, width proportions, 12px gaps, maximum scroll vs final target, actual measured offsets and selected nearest index, progress and receipts. Condition-based settle requires target alignment within subpixel tolerance and at least 200 ms of continuously stable geometry and matching receipt. Test buttons/touch, bookmark/Restore/Undo/Reset, native keyboard and scrollBy, actual viewport resize and CSS re-snap, archive, artwork, strict document-fit checks, 404 and page errors.
- Pinned Pages deployment after model and browser tests, independent CodeQL with full source extraction.


### Verified deployment, 29 December 2026

At [source revision 28b57fe](https://github.com/brajesh31-dev/scroll-snap-folio-gallery/commit/28b57fefeb8c4efb98106bff3f8e176d894c93a4), [Pages verification and deployment](https://github.com/brajesh31-dev/scroll-snap-folio-gallery/actions/runs/52626682498) passed both Node tests and all eight native scroll journeys; [CodeQL](https://github.com/brajesh31-dev/scroll-snap-folio-gallery/actions/runs/52626682529) successfully extracted all four tracked JavaScript and two workflow files. Four security alert lists displayed zero open alerts at review; this is not a guarantee of absence of defects. An independent model sweep against the published source checked 1,001 integer widths from 280 to 1,280 pixels, 57,057 nearest-position cases and 183,183 assertions.

A separate deployed-browser session measured a 1,239-pixel rail: Fold 0, Grain 904, Panel 1,610 (0.1 px from measured 1,609.9), Edge 2,663 of 2,663 maximum (0.4 px from measured 2,662.6). Bookmark Grain → Panel, navigate Edge, Restore Panel, Undo Grain, Reset Fold, and native ArrowRight → Grain were observed. No document horizontal overflow was observed in that session. The receipt intentionally follows the closest plate during smooth scrolling; only stable geometry represents alignment. The hosted fixture captures one actual browser-side snapshot after at least 200 ms of continuous stable geometry and matching receipts. Earlier failed proof runs prompted isolation of document-level scrolling from the native rail and correction of test observation timing, without removing geometry or interaction assertions.

[Open the deployed bench](https://brajesh31-dev.github.io/scroll-snap-folio-gallery/bench.html).

## Provenance and scope

Independently authored original code, graphic plates and fictional text. W3C CSS Scroll Snap Level1 is conceptual reference. Public Framer Quadro Studio listing informs broad editorial gallery hierarchy, not copied implementation or artwork. No client claims, proprietary media, external scroll library, uploads, analytics, storage or real data. Native scroll physics vary by browser; no identical animation promise. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md), [CONTRIBUTING](CONTRIBUTING.md).
