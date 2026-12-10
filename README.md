# Mayank Kumar Yadav — Portfolio

Personal portfolio of **Mayank Kumar Yadav**, B.Tech Mechanical Engineering (1st year), Manav Rachna University.

- Opening: multilingual "Hello" greeting, curtain lifts with a curved edge, hero builds (GSAP)
- Smooth 3D background: flowing aurora light + twinkling stars (three.js shader)
- Projects section with reveal animations, 3D hover tilt, autoplaying videos and a lightbox

## Run locally
The page uses ES modules, so open it through a local server (not by double-clicking the file):

- VS Code → install **Live Server** → right-click `index.html` → *Open with Live Server*, or
- `python -m http.server` in this folder, then open http://localhost:8000

## Structure
```
index.html
css/style.css
js/main.js        UI, intro + scroll animations, projects, lightbox
js/bg3d.js        three.js aurora + stars background
js/vendor/        three.js, GSAP, Lenis (bundled, no CDN needed)
assets/img/       photos
assets/videos/    project videos
```

Edit project text and media in the `PROJECTS` list at the top of `js/main.js`.
