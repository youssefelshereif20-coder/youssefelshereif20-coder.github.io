/* ============================================================================
   YOUR PROJECTS  —  the only file you need to edit to add work
   ============================================================================

   Every block below becomes one tile in the grid, in this order.
   The layout sorts itself out, so you never touch the HTML.

   TO ADD A PROJECT
   1. Put the video in this same folder:            assets/projects/
   2. Put a poster still next to it, same name:     assets/projects/
      (a jpg of any frame — it shows before the video plays)
   3. Copy one block below, paste it above the closing  ];
   4. Change the text, the two file names, and set placeholder: false.

   TO REMOVE A PROJECT
   Delete its block, from the { after the previous one to the }, that ends it.
   Or set hidden: true to keep the block and take it off the site.

   FIELDS
   title        the name on the tile and in the player
   blurb        one or two sentences, shown when the tile is opened
   video        path to the mp4, relative to index.html
   poster       path to the still image
   format       "16:9" landscape · "9:16" vertical · "1:1" square
   tags         1 to 3 short labels, e.g. ["Explainer", "Arabic VO"]
   year         optional, e.g. "2026"
   client       optional, the client name. Leave "" for personal work.
   feature      true = full-width tile. Use it on your best piece.
   placeholder  true shows the PLACEHOLDER badge. Set false when the
                clip is your own work.
   hidden       true keeps the block but takes it off the site.
   ============================================================================ */

window.PROJECTS = [

  /* ---------- YOUR WORK ---------- */
  /* Nothing real in here yet. When you have a clip, copy the block below,
     paste it here, change the text and the file names, and set
     placeholder: false. Set feature: true on your best piece to give it
     the full-width card with the copy panel. */

  /* ---------- PLACEHOLDER SLOTS (swap in your own clips) ---------- */
  {
    title: "Vertical reel",
    blurb: "A 9:16 slot for a reel, a short or a story cut. Drop your clip in and rewrite this line.",
    video: "assets/projects/w1.mp4",
    poster: "assets/projects/w1.jpg",
    format: "9:16",
    tags: ["Reel", "9:16"],
    year: "",
    client: "",
    feature: false,
    placeholder: true
  },
  {
    title: "Brand film",
    blurb: "A 16:9 slot for a brand film or a longer piece. This one is the widest crop in the grid.",
    video: "assets/projects/w2.mp4",
    poster: "assets/projects/w2.jpg",
    format: "16:9",
    tags: ["Film", "16:9"],
    year: "",
    client: "",
    feature: false,
    placeholder: true
  },
  {
    title: "Social cut",
    blurb: "A 1:1 slot for feed posts and square edits.",
    video: "assets/projects/w5.mp4",
    poster: "assets/projects/w5.jpg",
    format: "1:1",
    tags: ["Social", "1:1"],
    year: "",
    client: "",
    feature: false,
    placeholder: true
  },
  {
    title: "Ad cut",
    blurb: "A 16:9 slot for an ad cut. Same clip, different length and ratio is usually the whole job.",
    video: "assets/projects/w3.mp4",
    poster: "assets/projects/w3.jpg",
    format: "16:9",
    tags: ["Ad", "16:9"],
    year: "",
    client: "",
    feature: false,
    placeholder: true
  },
  {
    title: "Night cut",
    blurb: "A 16:9 slot for a night shoot, a music video or a title sequence.",
    video: "assets/projects/w6.mp4",
    poster: "assets/projects/w6.jpg",
    format: "16:9",
    tags: ["Music", "16:9"],
    year: "",
    client: "",
    feature: false,
    placeholder: true
  },
  {
    title: "Motion piece",
    blurb: "A 9:16 slot for an animation, a logo build or a title sequence.",
    video: "assets/projects/w4.mp4",
    poster: "assets/projects/w4.jpg",
    format: "9:16",
    tags: ["Motion", "9:16"],
    year: "",
    client: "",
    feature: false,
    placeholder: true
  }

];
