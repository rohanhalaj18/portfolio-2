# Rohan Halaj — Portfolio, Chapter 01

A portrait-first, manga-inspired developer portfolio. Original photograph clipped in an SVG silhouette; CSS perspective and pointer/touch interaction create layered depth. Animated orbit, floating leaves, marquee, skill tickets and scroll reveals. Project filters, keyboard support and a reduced-motion mode included.

## Run locally
Run `python3 -m http.server 8000` here, then open http://localhost:8000.

## Vercel
Import the repository into Vercel with framework preset **Other**, root directory `./`, and no build command or output override. The site uses static HTML/CSS/JS and requires no API keys. Vercel will deploy subsequent production-branch commits.

## Edit
- `index.html`: personal information, projects, inline SVG illustrations and portrait mask
- `style.css`: typography, layout, responsive styles and animations
- `script.js`: 3D perspective tilt, project filters and scroll reveals
- `assets/portrait.png`: original personal portrait; if replacing the image, adjust the inline SVG clip path to match the new silhouette

The portrait belongs to Rohan; do not reuse it without permission.
