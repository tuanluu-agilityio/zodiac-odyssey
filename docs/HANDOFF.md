# Zodiac Odyssey handoff

## Celestial projections and elemental audio

The hero's previous and next controls cycle through the Tidal Oracle and twelve illustrated sign projections. Each sign uses its atlas artwork and schematic star coordinates. The central link opens its dossier. Atlas tiles reveal their star paths on hover or keyboard focus. Both languages use the same navigation and the existing hash URLs.

Ambience starts muted. After activation, stereo tones and filtered noise change with the elemental scene, filter or sign. Selecting a chart star sounds a short panned note. The saved volume controls the whole mix.

Verification for this update used a V8 harness. The 13 existing date and route cases passed. In English and Vietnamese all twelve scene links, names, artwork paths, star counts, element selections and navigation wraparound passed. Audio control tests used a mock AudioContext to exercise muted startup, playback, four elemental selections, star notes, language switching, muting and resuming. Windows execution was unavailable. The production build, rendered layouts and an audible listening pass still need verification for this update.

## Earlier release · Surreal observatory

The landing scene shows the Tidal Oracle suspended over a night sea. An illustrated atlas and a horizontal index both lead to the twelve existing sign URLs. The star wheel opens in a native dialog and initializes WebGL on first use. Escape returns focus to the opener. Selecting a sign closes the dialog and brings its heading into focus. The earlier engraved portraits still illustrate the star charts and myth readings. The solar Leo chapter retains its original narrative.

The production output is in `dist/`. Run `npm.cmd run preview` on Windows to serve it locally. This milestone was verified locally on 2026-11-28.

| Check | Result |
| --- | --- |
| Static build | Production build and syntax checks passed. All 13 existing unit tests passed. |
| Images and layout | Chromium decoded all twelve landscape files. The homepage, index and atlas fit at 320, 375, 414, 640, 701, 1024 and 1920 CSS pixels in English and Vietnamese. The index scrolls horizontally on narrow screens. |
| Navigation and tools | All twelve hash routes, direct reload, the sign index, four element filters, the date finder, compatibility, locale persistence and both ambient-sound control states passed. |
| Keyboard and motion | The wheel opened with Enter, closed with Escape and restored focus. Sign and star selection worked by keyboard. The reduced-motion SVG fallback passed with WebGL disabled. |
| Rendering | At 1440, 768 and 390 CSS pixels, the default artwork used zero WebGL draws before the wheel opened. The optional dial drew with SwiftShader at all three widths. Browser checks recorded no page exceptions or failed local resources. |

Review the [desktop homepage](screenshots/1440.png), [mobile homepage](screenshots/390.png), [Vietnamese atlas](screenshots/atlas-vi.png) and [sign dossier](screenshots/sign-detail.png). Artwork provenance and the ImageGen briefs are in [the asset registry](ASSET_REGISTRY.md). Physical devices, Safari, Firefox and audio playback quality remain unverified for this release.

## Earlier static release

The working site is in index.html and src/. Run npm run build to regenerate dist/. Netlify uses the included netlify.toml. The checkout uses zero npm dependencies and requires no backend. The owner has not authorized a deployment.

| Milestone | Verified result |
| --- | --- |
| Foundation and observatory | Production build and JS syntax checks. Chromium displayed the interactive dial at 1440, 768 and 390 pixels. |
| Atlas and content | Tested all twelve hash routes, direct-route reload, star selection, keyboard activation, twelve WebP assets in the build, both locales and locale persistence. |
| Tools | Verified element filtering, leap-day zodiac lookup and comparison updates in Chromium. All twelve date transitions, the preceding day, invalid dates and year rollover passed 13 unit tests. |
| Editorial and release | Reviewed desktop, mobile and Vietnamese dossier screenshots. Browser check recorded zero uncaught JavaScript exceptions. Reduced-motion mode disabled the orbital animation. |

## Reproduce browser verification

Start npm run preview. Pass the path to a Chromium headless shell binary to node scripts/browser-check.mjs. Set ZODIAC_TEST_URL if using a different origin or port. The script writes PNG captures to docs/screenshots.

## Earlier performance sample

One final local pass used Chromium headless on Windows, software rendering, DPR 1, no CPU or network throttling, and a roughly one-second requestAnimationFrame sample after navigation. Viewport 1440 measured 916 ms LCP and 36 FPS, 768 measured 308 ms and 55 FPS, and 390 measured 256 ms and 58 FPS. These measurements describe the local test setup. Physical mobile devices, throttled downloads, a prolonged memory session and non-Chromium engines need separate verification.

## Earlier architecture and follow-up

- app.js owns the hash route, wheel, filters and star chart. Locale and tools live in locale.js, astronomy and myth content in signs.js and editorial.js, and date math in zodiac-date.js.
- CSS perspective, SVG and Canvas 2D implement the observatory and element scenes. The hero uses a procedural textured sky and layered vector dial. Full volumetric WebGL rendering and GPU-specific profiling remain open.
- The sign charts illustrate selected stars and are unsuitable for pointing a telescope. The source references and artwork provenance are in ASSET_REGISTRY.md.
- Ambient sound is generated locally and starts muted on every page load. The volume setting persists, with fading and resource cleanup. Audio output quality was not verified by listening.
- Next improvements are to verify on physical devices and Safari/Firefox, run a dedicated screen-reader and contrast audit, and profile the rendering loop under device and network constraints.



## Earlier visual review prototype checkpoint

The visual reference kit lives in references/. Its boards and rendering strategy are documented in docs/VISUAL_DIRECTION.md. The new prototype adds original nebula and Nemean lion WebP illustrations, a three-dimensional WebGL zodiac dial with semantic HTML sign links and the focused, localized Leo chapter. ELEVEN existing sign profiles retain the prior template while this prototype waits for human review. Direct Leo access is #sign/leo. The scene has an SVG fallback when WebGL is unavailable and stops rendering when hidden. See docs/PROTOTYPE_PLAN.md for the checkpoint and docs/screenshots/ for visual captures. 
pm.cmd run build completed, the module smoke check succeeds and all 13 zodiac boundary tests pass.

The first browser run exercised desktop, tablet, mobile, navigation, localization and reduced motion. A separate Leo direct-entry browser run was cut short while rendering the full set of sign images under software WebGL. The desktop hero capture is reviewed. The three viewport snapshots and Leo capture from the earlier canvas dial predate the new prototype and do not document it. SwiftShader measured 17–21 frames per second. Actual physical GPU performance is unknown. Re-run scripts/browser-check.mjs with --enable-unsafe-swiftshader --use-gl=angle --use-angle=swiftshader when taking new captures to avoid repeated GL readback. External web font access is unavailable, so system fallbacks were used.
