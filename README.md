# Zodiac Odyssey

A bilingual static exhibition about the twelve Western zodiac signs, their astronomical counterparts and their classical myths.

## Run locally

Use Node.js 22 or later. There are no application package dependencies.

```sh
npm run dev
npm test
npm run build
npm run preview
```

The preview uses port 4173 by default. Set ZODIAC_PORT to select a different port. Netlify runs npm run build and publishes dist using the supplied netlify.toml. Direct links such as /#sign/pisces use URL fragments and work on static hosts without rewrites.

[Handoff](docs/HANDOFF.md) · [Implementation plan](docs/IMPLEMENTATION_PLAN.md) · [Visual direction](docs/VISUAL_DIRECTION.md) · [Asset registry](docs/ASSET_REGISTRY.md)

