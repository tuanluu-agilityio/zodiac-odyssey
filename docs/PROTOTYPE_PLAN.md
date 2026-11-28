# Human review milestone

## Scope and flow

A first-time visitor can enter the solar Leo experience from the homepage or the wheel, examine a star, read its mythology, compare astronomy with traditional astrology and return to the atlas. Both languages and the existing deep links stay available. The eleven existing sign dossiers retain their earlier presentation until the owner reviews this prototype.

| Phase | Scope | Depends on | Acceptance |
| --- | --- | --- | --- |
| Foundation | Inspect the eight visual boards, the two instruction files, prior handoff and browser environment | Reference kit and existing static app | Document composition, palette, navigation and fallback |
| Observatory | Real-time lit three-dimensional geometry, responsive layout, original sky and layered starfield | Surface geometry, semantic anchor alignment | Keyboard and touch links work, GPU and vector modes are both usable |
| Leo | Illustrated sign experience, narrative, chart, sources and bilingual content | Existing sign data and a commissioned-for-project lion illustration | Direct link and wheel both open Leo, all content is readable on mobile |
| Polish | Camera motion, reduced-motion experience, resizing, lazy loading and inherited tools | Integrated prototype | No horizontal overflow or uncaught runtime errors |
| Review | Build static output, exercise routes, capture three sizes and measure performance | Integrated app | Hand off local URL, screenshots, measurements and known limitations for review |

The standalone ES modules and Netlify copy build keep the existing entry points. Native WebGL adds depth to the hero without a runtime framework. Use the semantic SVG and CSS dial if the GPU path fails. See HANDOFF.md and prototype-review/ for verified checkpoints.

