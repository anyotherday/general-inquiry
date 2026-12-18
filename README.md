# General Inquiry

V1 brand site for General Inquiry. Static HTML, CSS and JS with no build step or dependencies.

- `public/index.html`: all copy
- `public/styles.css`: type, grid, colors (tokens at the top)
- `public/main.js`: Seattle clock, the dithered Fig. 1, copy-email button, page-weight readout
- `public/fonts/`: Inter Tight and IBM Plex Mono (SIL OFL), self-hosted

## Run locally

```sh
python3 -m http.server 8437 --directory public
```

## Deploy

Import this repo in Vercel (framework preset "Other"). `vercel.json` serves `public/`. Every push gets a preview URL.

## Before public launch

- Swap `nico@rouxadvisory.com` for the generalinquiry.com address (index.html, one place).
- Remove the `noindex` meta tag and the `X-Robots-Tag` header in `vercel.json`.
- Confirm timing copy ("a few weeks, depending on scope").
