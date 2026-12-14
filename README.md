# Jamie Robertson Joiners Website

Website for Jamie Robertson Joiners - joinery-led building contractor in Stirling, Scotland.

**Live site:** https://jrobertson-joiners.co.uk

## Tech Stack

- **Framework:** [Astro](https://astro.build/) v7
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) v4
- **Hosting:** GitHub Pages
- **Image Optimization:** Sharp

## Development

Node 26.15.0 is pinned in `astro/.nvmrc` (`nvm use` picks it up).

```bash
cd astro
npm install
npm run dev
```

## Build

`npm run build` runs `astro check` (type-checking) before `astro build`.

```bash
cd astro
npm run build
npm run preview
```

## Analytics

Google Analytics 4 is on: `gaMeasurementId` in `astro/src/data/site.ts` holds the property's `G-` ID (`G-R33LZFKRGS`). While it is set, the site renders the gtag snippet, allows the Google hosts in the Content Security Policy, and shows the cookies section of the privacy policy. Emptying it turns all three off. The site sends three conversion events: `phone_call`, `whatsapp_click` and `generate_lead` (contact form).

## Deployment

Automatically deployed via GitHub Actions when changes are pushed to the `master` branch. Pull requests build and run an internal link check (lychee) without deploying.

See [.github/workflows/astro-deploy.yml](.github/workflows/astro-deploy.yml) for the deployment workflow.
