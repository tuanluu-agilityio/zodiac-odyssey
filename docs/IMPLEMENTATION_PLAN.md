# Product and implementation plan

The visit begins at an interactive celestial dial, continues through an element-filtered atlas, and opens a shareable sign dossier. The tools and editorial journey are available in English and Vietnamese.

| Phase | Scope and dependencies | Acceptance checkpoint |
| --- | --- | --- |
| Foundation | Static application shell, browser ES modules, CSS design system, locale and semantic controls | Production build runs with zero installed packages |
| Observatory | Procedural sky, vector dial, depth transforms, hover, pointer, motion settings, and route links | Twelve links appear with readable text and keyboard focus |
| Sign atlas | Twelve dossiers, localized dates and metadata, classical sources and interactive schematic charts | All sign routes and boundaries covered by unit tests |
| Tools | Element filters and scenes, birth-date finder, compatibility, saved locale | Calendar validation, dates stay in page, responsive and accessible controls |
| Editorial polish | Twelve optimized portraits, scroll reveals, astronomy and mythology, original ambience | Source links, artwork registry and muted startup |
| Release | Syntax checks, unit tests, browser checks when available, Netlify build and handoff | Release evidence and outstanding work in HANDOFF.md |

CSS perspective layers and Canvas 2D were chosen to avoid a WebGL dependency and keep the scene available on modest devices. This limits volumetric geometry. Hash URLs preserve direct linking on simple static hosts. Astrological ranges are approximate, rulers are traditional, and charts are schematic.

