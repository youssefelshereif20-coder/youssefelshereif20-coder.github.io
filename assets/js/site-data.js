/* ============================================================================
   SITE DATA  —  the numbers and the work history
   ============================================================================

   Everything on this page that is a fact about Youssef lives here, in one
   place. Edit the values, save, push. Nothing else needs touching.

   If you delete an entry, the page drops it and closes the gap: the stats row
   and the timeline both read correctly with one, two or three items.

   STATS  (the row under the hero buttons)
     value    the big number or word, e.g. "1.5" or "AR / EN"
     suffix   optional, sits right after the value, e.g. "+"
     label    the small line under it, e.g. "years editing"

   EXPERIENCE  (the timeline)
     period   how long, or the dates, e.g. "5 months · current"
     role     the job title
     org      the company, or "Freelance"
     current  true puts a "Now" mark on that row. Only one should be true.
     note     optional one line about the work. Leave "" for none.
   ============================================================================ */

window.SITE = {

  /* --- the numbers -------------------------------------------------------
     Every value here is something he said himself. There is no project count
     on purpose: his Drive folder is organised by format, not by client or
     campaign, so a project count cannot be read off it. Add one here only if
     he gives you the number. */
  stats: [
    { value: "1.5", suffix: "", label: "years in the field" },
    { value: "3",   suffix: "", label: "roles so far" },
    { value: "AR / EN", suffix: "", label: "working languages" }
  ],

  /* --- where he has worked ----------------------------------------------
     Order: newest first. Durations are what he gave; no dates were invented. */
  experience: [
    {
      period: "5 months &middot; current",
      role: "Video editor",
      org: "Brandizer",
      current: true,
      note: ""
    },
    {
      period: "3 months",
      role: "Video editor",
      org: "Media Power",
      current: false,
      note: ""
    },
    {
      period: "7 months",
      role: "Freelance editor",
      org: "Freelance",
      current: false,
      note: ""
    }
  ]

};
