# Youssef El Shereif — portfolio site

A static one-page portfolio. No build step, no dependencies, no account needed.
Open `index.html` in a browser and it works.

```
portfolio/
├── index.html                  the page (hero, work, about, services, contact)
├── README.md                   this file
└── assets/
    ├── css/style.css           all styling
    ├── js/main.js              grid, hover previews, video player
    ├── fonts/                  self-hosted fonts (no internet needed)
    └── projects/
        ├── projects.js         ← THE FILE YOU EDIT TO ADD WORK
        ├── portrait.jpg        the hero photo (cropped head and shoulders)
        ├── portrait-original.jpg   the untouched original photo
        └── w1…w6 .mp4 / .jpg   placeholder clips
```

## Add a project

1. Put the video in `assets/projects/`.
2. Export one frame as a `.jpg` with the same name, also in `assets/projects/`.
   That still shows before the video plays and while it loads.
3. Open `assets/projects/projects.js`, copy one block, paste it above the
   closing `];`, then change the text and the two file names.
4. Set `placeholder: false` so the PLACEHOLDER badge disappears. Set
   `feature: true` on your best piece to give it the full-width card with the
   copy panel on the left.

Nothing else to touch. The grid re-flows on its own, in the order of the blocks.
The file has a comment above every field explaining what it does.

## Change the hero photo

The hero photo is `assets/projects/portrait.jpg`. Replace that file and keep the
name; any portrait or landscape photo works, it is cropped to fill the frame.
The crop is set in `assets/css/style.css` on `.portrait-frame img`
(`object-position`), and the untouched original is kept next to it so the crop
can be redone later.

## Change the hero background video

`assets/projects/hero.mp4` with `hero.jpg` as its poster. Replace both, keeping
the names. Best result: 16:9, 8–15 seconds, no sound, under about 5 MB.

## Still marked as placeholder

- Instagram and WhatsApp rows in the Contact section are placeholders. Add the
  real handles in `index.html`, or delete those `<li>` blocks.
- The About copy and the four Services lines are a first draft written from what
  he does. They are plain text in `index.html`, edit freely.
- All six tiles are generated placeholder clips. Swap them for real work.

## Video tips

- H.264 MP4 plays everywhere. 720p or 1080p is plenty; keep each clip under
  about 8 MB so the page stays quick.
- Tiles crop to fill, so the middle of the frame is what shows in the grid. The
  full frame plays when the tile is opened.
- Set `format` in `projects.js` to match the real ratio (16:9, 9:16, 1:1). The
  featured tile uses it to size the video properly.

## Publishing (not done)

The site is plain files, so it can go on any static host later: Netlify, Vercel,
GitHub Pages, or his own hosting. No build command, no environment variables.
Upload the folder. Nothing has been purchased or published.
