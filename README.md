# Apraxxin Games & Mods website

Original Ultimate SHP site made by Rapid Web Development http://com-blitzkrieg-web-development.s3-website.us-east-2.amazonaws.com/

Static site, deployed to S3 by `.github/workflows/deploy.yml` on every push to `main`.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Apraxxin Games & Mods home page |
| `openwestwood.html` | OpenWESTWOOD (coming soon) |
| `charred-earth.html` | OpenRA Anthras Horizon: The Charred Earth |
| `napoleonic-wars.html` | OpenRA: The Napoleonic Wars |
| `tiberian-sun.html` | OpenRA: Tiberian Sun Apraxxin Edition |
| `ultimate-tanks.html` | Ultimate Tanks |
| `ultimate-shp-builder.html` + `ultimate-shp-builder.css` | Ultimate SHP builder (current page) |
| `websites.html` | Websites (links to the sites below) |
| `sites/sdg-harrisburg/` | SDG Harrisburg church website redesign (text copied unchanged from sdgharrisburg.com; contact form opens the visitor's email program) |
| `ultimate-shp.html`, `styles.css`, `gallery.html`, `styles2.css`, `script.js`, `Pictures/`, `gallery/` | Original Ultimate SHP site, kept unchanged |

## Assets

- `assets/css/apraxxin.css`: shared styles (red and black theme).
- `assets/js/forge.js`: sparks and flames on any element with class `forge`, plus the floating embers on the home page (`<body data-embers>`).
- `assets/js/gallery.js`: lightbox for `.gallery` grids.
- `assets/img/forge/*-cold.webp` / `*-hot.webp`: iron lettering rendered in Blender (Cycles). A `forge` link stacks the hot image on top of the cold one and fades it in on hover.
- `assets/gallery/<page>/NN.webp` (1600 px) and `NN-thumb.webp` (640 px): web copies of the screenshots in the project folders (`OpenWESTWOOD/`, `Napoleonic Wars/`, and so on). The original PNGs are kept in those folders.
- `assets/fonts/`: Cinzel Black and Black Ops One (SIL Open Font License).

## Adding a screenshot to a gallery

1. Save a 1600 px wide WebP as `assets/gallery/<page>/NN.webp` and a 640 px one as `NN-thumb.webp`.
2. Copy one of the `<a href="assets/gallery/...">` lines inside `<div class="gallery">` on that page and change the numbers.
