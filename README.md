# Youssef El Shereif — portfolio site

A static one-page portfolio. No build step, no dependencies.
Open `index.html` in a browser and it works.

Live at: https://youssefelshereif20-coder.github.io/
Repo: https://github.com/youssefelshereif20-coder/youssefelshereif20-coder.github.io

```
portfolio/
├── index.html                  the page (hero, work, about, services, contact)
├── README.md                   this file
└── assets/
    ├── css/style.css           all styling
    ├── js/main.js              grid, hover previews, video player
    ├── fonts/                  self-hosted fonts (no internet needed)
    ├── js/site-data.js         ← THE FILE YOU EDIT FOR NUMBERS AND WORK HISTORY
    ├── stills/                 the six frames shown in the work section
    └── projects/
        ├── projects.js         ← THE FILE YOU EDIT TO ADD WORK TILES
        ├── portrait.jpg        the hero photo (shown in a circle)
        └── portrait-original.jpg   the untouched original photo
```

## The numbers and the work history

Both live in `assets/js/site-data.js`, in one obvious place: the stats row under
the hero buttons, and the experience timeline. Edit the values there. Delete an
entry and the page drops it and closes the gap.

Nothing in that file may be invented. Every value must be something Youssef has
actually said. There is no project count on purpose: his Drive folder is sorted
by format, not by client or campaign, so a project count cannot be read off it.

## The work section

There is no tile grid right now, on purpose. Six frames from his finished cuts
are shown above the folder button (`assets/stills/`). The section points at the Google
Drive folder (`https://drive.google.com/drive/folders/13jtFEho0tY1fBuu654EluoHOTBlTvVcY`)
with one large "See all the work" button, and the same link is in the top nav as
"Full reel". When real clips exist, the grid appears above that button and the
button stays as the link to the full folder.

## Add a project

1. Put the video in `assets/projects/`.
2. Export one frame as a `.jpg` with the same name, also in `assets/projects/`.
   That still shows before the video plays and while it loads.
3. Open `assets/projects/projects.js`, copy the example block at the bottom of
   that file, paste it into the list, then change the text and the two file
   names. Set `feature: true` on your best piece to give it the full-width card
   with the copy panel on the left.

Nothing else to touch. The grid re-flows on its own, in the order of the blocks.
The file has a comment above every field explaining what it does.

## Change the hero photo

The hero photo is `assets/projects/portrait.jpg`. Replace that file and keep the
name; any portrait or landscape photo works, it is cropped to fill the frame.
The crop is set in `assets/css/style.css` on `.portrait-frame img`
(`object-position`), and the untouched original is kept next to it so the crop
can be redone later.

## Hero background

The hero background is a CSS gradient and the site-wide grain overlay, in
`assets/css/style.css` on `.hero-bg`. There is no background video anywhere on
the site.

## Still a draft

- The About copy and the four Services lines are a first draft written from what
  he does. They are plain text in `index.html`, edit freely.

## Video tips

- H.264 MP4 plays everywhere. 720p or 1080p is plenty; keep each clip under
  about 8 MB so the page stays quick.
- Tiles crop to fill, so the middle of the frame is what shows in the grid. The
  full frame plays when the tile is opened.
- Set `format` in `projects.js` to match the real ratio (16:9, 9:16, 1:1). The
  featured tile uses it to size the video properly.

## Publishing

Hosted on GitHub Pages from the repo above, branch `main`, folder `/`.
A push to `main` goes live in about a minute.
