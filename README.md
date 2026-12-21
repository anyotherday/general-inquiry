# General Inquiry

V1 brand site for General Inquiry. Static HTML, CSS and JS with no build step or dependencies.

- `tools/build.py`: all page copy and the shared header/colophon. Edit here, then run `python3 tools/build.py` to regenerate `public/*.html`.
- `public/styles.css`: type, grid, room colors (tokens at the top)
- `public/main.js`: Seattle clock, the grain figures (one density function per room), layer selection, card flip, unfolding notes, copy-email, page weight
- `public/fonts/`: Inter Tight and IBM Plex Mono (SIL OFL), self-hosted

## Run locally

```sh
python3 tools/serve.py   # clean URLs, like Vercel
```

## Deploy

Import this repo in Vercel (framework preset "Other"). `vercel.json` serves `public/`. Every push gets a preview URL.

## Before public launch

- Swap `nico@rouxadvisory.com` for the generalinquiry.com address (index.html, one place).
- Remove the `noindex` meta tag and the `X-Robots-Tag` header in `vercel.json`.
- Confirm timing copy ("a few weeks, depending on scope").
