/* ============================================================================
   BRANDS  —  the list behind the logo slider
   ============================================================================

   ONE LINE PER BRAND. Add a line, save, push: the slider picks it up.
   Delete a line and the brand disappears. Nothing else needs touching.

   FIELDS
     name    the name that shows under the logo once it lights up
     color   the brand's own colour (hex), read off the real artwork: the
             shield, the end card, the pack. It is the colour of the glow and
             the wordmark, and of the lit frame when `field` is set
     logo    optional. A file in assets/brands/ (svg or png with a transparent
             background). Leave "" and the name is drawn as a clean wordmark
             in the site's own type instead
     tint    true  = the logo file is one colour, so it gets filled with `color`
             false = the logo file has its own colours, and they come back
                     from grey when you hover it
     field   optional. The colour field the logo actually sits on in the work
             (an end card). When set, the frame fills with it as the logo
             comes back, so the lit frame looks like the card it came from.
     h       optional. height of the logo in px, when a square mark needs to
             sit bigger than a wide wordmark (default 44)
     maxw    optional. max width of the logo in px (default 200)

   ---------------------------------------------------------------------------
   THIS LIST IS HIS, CHECKED AGAINST THE VIDEOS IN HIS DRIVE FOLDER
   ("my portfolio", the link behind the "all my work" button):

     saib              billboard 21% / Prime, ATM film, car finance, IVR
                       logo lifted from the bank's own mark
     رويال             Royal pasta — the beach reel and the Instagram cut
                       (royalpasta.eg); the shield is the pack's own logo
     Bajaj             the tuk-tuk film and the two motorcycle films, end card
                       "BAJAJ · LOVED IN 100 COUNTRIES" (GB Auto, 16193):
                       the swoosh + BAJAJ lockup lifted from that card
     اسطوات            OSTAWAT — the truck films, the AI film, the insurance
                       film; the wordmark and its tagline are from the end card
     The Vie           the two teasers, mint end card "The Vie"
     جمعية مصر المحروسة بلدي   the green mobile films (his call: the full official name)
     EL GALLA GOLD     the gold film (Motion videos/elgala.mp4): pack, coins,
                       bars. The seal prints "EL GALLA GOLD · EST. 1950 ·
                       THE ORIGIN OF COINS & BARS"
     Maydum Developments  the real-estate film (editing/shots maydum.mp4),
                       yellow wordmark on the end card
     د. مصطفى حجازي     his interview in the youtube folder — the «م» seal
                       with his name in calligraphy is the end card

   Colours are taken from the work itself (the shield, the end card, the pack).
   ============================================================================ */

window.BRANDS = [

  /* --- marks that carry their own colours in the artwork ------------------ */
  { name:"saib",                color:"#CF3830", logo:"assets/brands/saib.png",    tint:false, h:56, maxw:170 },
  { name:"رويال",               color:"#EF2C2D", logo:"assets/brands/royal.png",   tint:false, h:84, maxw:96 },
  { name:"جمعية مصر المحروسة بلدي", color:"#FA9B29", logo:"assets/brands/masr.png",  tint:false, h:84, maxw:96 },
  { name:"Maydum Developments", color:"#FCD800", logo:"assets/brands/maydum.png",  tint:false, h:54, maxw:210 },
  { name:"د. مصطفى حجازي",      color:"#C9A46A", logo:"assets/brands/hegazy.png",  tint:false, h:68, maxw:84 },

  /* --- marks that are one colour in the source: white on their own coloured
         end card, so the card's field is what lights up -------------------- */
  { name:"Bajaj",               color:"#1D5CA9", field:"#1D5CA9", logo:"assets/brands/bajaj.png",   tint:false, h:64, maxw:112 },
  { name:"اسطوات",              color:"#1508C0", field:"#1508C0", logo:"assets/brands/ostawat.png", tint:false, h:58, maxw:92 },
  { name:"The Vie",             color:"#86ABA0", field:"#86ABA0", logo:"assets/brands/vie.png",     tint:false, h:58, maxw:130 },
  { name:"EL GALLA GOLD",       color:"#1F3B75", field:"#1F3B75", logo:"assets/brands/elgala.png",  tint:false, h:70, maxw:80 }

];
