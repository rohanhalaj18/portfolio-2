# Rohan Halaj — Portfolio, Chapter 01

A portrait-first, manga-inspired developer portfolio. Rohan’s transparent portrait framed in a cropped SVG viewBox; CSS perspective and pointer/touch interaction create layered depth. Animated orbit, floating leaves, marquee, skill tickets and scroll reveals. Project filters, keyboard support and a reduced-motion mode included.

## Run locally
Run `python3 -m http.server 8000` here, then open http://localhost:8000.

## Vercel
Import the repository into Vercel with framework preset **Other**, root directory `./`, and no build command or output override. The site uses static HTML/CSS/JS and requires no API keys. Vercel will deploy subsequent production-branch commits.

## Edit
- `index.html`: personal information, projects, inline SVG illustrations and portrait framing
- `style.css`: typography, layout, responsive styles and animations
- `script.js`: 3D perspective tilt, project filters and scroll reveals
- `assets/portrait.png`: transparent personal portrait; adjust the SVG viewBox if the next photo has different framing

The portrait belongs to Rohan; do not reuse it without permission.

## Typography & motion
Self-hosted Anton, Manrope and Caveat Brush (SIL Open Font License; Latin subsets in assets/fonts with licenses). Scroll-driven background name, masked text and image reveals, reading progress, section navigation, swipeable project gallery, and a pausable ticker. The original portrait and full project/hackathon archive remain unchanged. Large interactive skill panels and original code-drawn pixel characters replace the illustrated landscape.
