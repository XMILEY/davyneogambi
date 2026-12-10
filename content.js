/* ==========================================================
   EDIT THIS FILE — it's the only place you need to touch
   to make the site yours. Replace the placeholder text, then
   drop real images in /assets and point `image:` at them.
   ========================================================== */
window.SITE = {
  name: "Davyne Ogambi",
  roles: "Filmmaker · Photographer · Designer",
  city: "Nairobi, Kenya",
  email: "davyneogambi@gmail.com",
  instagram: "bizi4dave",              // without the @
  url: "https://yourname.vercel.app",
  description: "Davyne Ogambi is a Nairobi-based filmmaker, photographer and designer telling stories for music, tech, community and brands.",

  // Optional: paste a Formspree / Getform / Web3Forms endpoint to receive
  // inquiries in your inbox. Leave "" to open the visitor's email app instead.
  formEndpoint: "https://api.web3forms.com/submit",
  formAccessKey: "2be9c9e7-ffb0-45b8-9bcb-18a7b9380307",   // Web3Forms public key; submissions go to davyneogambi@gmail.com

  // Slugs shown in the rotating hero (in order)
  featured: ["most-wanted-highlight", "aflewo-2026", "wedding-film"],

  rails: [
    {
      id: "films", title: "Films", sub: "Events · Weddings · Highlights",
      items: [
        { slug: "most-wanted-highlight", title: "The Most Wanted · Highlight", sub: "Event highlight · SBN Media", kind: "film",
          logline: "The night in one watch: the crowd, the stage and the moments in between.",
          meta: "Event highlight · SBN Media · Kolacopia × Active Vibes KE",
          colors: ["#c1272d", "#3a0a0c"], youtube: "7686WRECkeU", image: "",
          story: "The Most Wanted was an event by Kolacopia and Active Vibes KE, produced with SBN Media. I headed the production and covered the night in two ways: as the photographer, and by running the live production. This highlight pulls the best of it into one short film.",
          credits: [["Production lead", "Davyne Ogambi"], ["Photography", "Davyne Ogambi"], ["Live production", "Davyne Ogambi"], ["Produced under", "SBN Media"], ["Event by", "Kolacopia × Active Vibes KE"]] },
        { slug: "aflewo-2026", title: "AFLEWO 2026", sub: "Event film + photography · 2026", kind: "film",
          logline: "Aflewo 2026, covered on video and in stills.",
          meta: "Event film + photography · 2026 · SBN Media",
          colors: ["#7b2cbf", "#240046"], youtube: "U-F7glMQw64", image: "",
          story: "For Aflewo 2026 I shot both the video and the photographs for SBN Media. The film is above, and the full set of photographs is in the online gallery linked below.",
          links: [{ label: "View the photo gallery", href: "https://galleries.vidflow.co/o56z0a74" }],
          credits: [["Videography", "Davyne Ogambi"], ["Photography", "Davyne Ogambi"], ["Produced under", "SBN Media"]] },
        { slug: "wedding-film", title: "Faith & Michael · A Story Called Us", sub: "Wedding film", kind: "film",
          logline: "A story called us: the full wedding film.",
          meta: "Wedding film · SBN Media",
          colors: ["#2a9d8f", "#082b27"], youtube: "TCS--F1-Qes", image: "",
          story: "I was grateful to shoot Faith and Michael's wedding for SBN Media. This is the full wedding film, made to hold on to the day as it felt.",
          credits: [["Filmed by", "Davyne Ogambi"], ["Produced under", "SBN Media"]] },
        { slug: "wedding-highlight", title: "Faith & Michael · Wedding Highlight", sub: "Wedding highlight", kind: "film",
          logline: "The short version of A Story Called Us.",
          meta: "Wedding highlight · SBN Media",
          colors: ["#1b6ca8", "#06223a"], youtube: "y95NdfHw8LQ", image: "",
          story: "The highlight cut of Faith and Michael's wedding, for anyone who wants the day in a few minutes. Shot for SBN Media.",
          credits: [["Filmed by", "Davyne Ogambi"], ["Produced under", "SBN Media"]] }
      ]
    },
    {
      id: "live", title: "Live production", sub: "Live performances · Live streams",
      items: [
        { slug: "most-wanted-and-friends", title: "The Most Wanted & Friends", sub: "Live performance · ft. Thukuthela, GL Ceejay & JazzWRLD", kind: "film",
          logline: "A live set with Thukuthela, GL Ceejay and JazzWRLD.",
          meta: "Live performance · The Most Wanted · SBN Media",
          colors: ["#d62f89", "#2b0a3d"], youtube: "2DjxZVDGv84", image: "",
          story: "A live performance from The Most Wanted featuring Thukuthela, GL Ceejay and JazzWRLD. I headed the production for SBN Media and ran the live production for the night.",
          credits: [["Production lead", "Davyne Ogambi"], ["Live production", "Davyne Ogambi"], ["Produced under", "SBN Media"], ["Featuring", "Thukuthela, GL Ceejay, JazzWRLD"]] },
        { slug: "nkosazana-daughter-live", title: "Nkosazana Daughter · Live", sub: "Live performance · The Most Wanted", kind: "film",
          logline: "Nkosazana Daughter, live at The Most Wanted.",
          meta: "Live performance · The Most Wanted · SBN Media",
          colors: ["#e63946", "#3d0a10"], youtube: "j-2B3tCBMOM", image: "",
          story: "Nkosazana Daughter's live performance at The Most Wanted, captured as part of the live production I headed for SBN Media.",
          credits: [["Production lead", "Davyne Ogambi"], ["Live production", "Davyne Ogambi"], ["Produced under", "SBN Media"]] },
        { slug: "kioli-farewell", title: "Celebrating the Life of John Kioli Kalua", sub: "Farewell service · Live stream · Kitui", kind: "film",
          logline: "A farewell service in Kitui, streamed live.",
          meta: "Live stream · Farewell service · Kitui · SBN Media",
          colors: ["#3a86ff", "#0b1a40"], youtube: "kjK4pInJOrs", image: "",
          story: "A farewell service celebrating the life of John Kioli Kalua, streamed live from Kitui. I led the live production team for SBN Media.",
          credits: [["Live production lead", "Davyne Ogambi"], ["Produced under", "SBN Media"]] }
      ]
    },
    {
      id: "stills", title: "Stills", sub: "Events · Music · Candid moments",
      items: [
        { slug: "event-stills", title: "Concert On The Road", sub: "Concert photography · 2026", kind: "stills",
          logline: "Backstage and on stage. Pictures made to give anyone who missed it serious FOMO.",
          meta: "Concert photography · 2026 · Client Name", colors: ["#d62f89", "#2b0a3d"], images: [], image: "",
          story: "Add 6–12 of your best frames to this item's `images` list and they'll show as a gallery.",
          credits: [["Photography", "Davyne Ogambi"]] },
        { slug: "conference", title: "Conference '25", sub: "Conference photography · 2025", kind: "stills",
          logline: "A two-day conference, in the moments between the talks.",
          meta: "Conference photography · 2025", colors: ["#2f4bff", "#0a0f3d"], images: [], image: "",
          story: "Venue, brief, turnaround.", credits: [["Photography", "Davyne Ogambi"]] },
        { slug: "community-hike", title: "Community Hike", sub: "Community photography · 2026", kind: "stills",
          logline: "A Saturday outdoors with good people.",
          meta: "Community photography · 2026", colors: ["#e63946", "#3d0a10"], images: [], image: "",
          story: "What it was and how you shot it.", credits: [["Photography", "Davyne Ogambi"]] },
        { slug: "mixer", title: "Networking Mixer", sub: "Event photography · 2026", kind: "stills",
          logline: "Candid, warm, never stiff.",
          meta: "Event photography · 2026", colors: ["#3a86ff", "#0b1a40"], images: [], image: "",
          story: "The event and your approach.", credits: [["Photography", "Davyne Ogambi"]] }
      ]
    },
    {
      id: "design", title: "Design", sub: "Identity · Title cards · Key art",
      items: [
        { slug: "identity", title: "Personal Identity", sub: "Personal brand identity", kind: "design",
          logline: "A logo system and the rules for using it.",
          meta: "Identity design · 2026", colors: ["#d7261e", "#6b0f0b"], images: [], image: "",
          story: "The idea behind the mark, colours and type.", credits: [["Design", "Davyne Ogambi"]] },
        { slug: "title-cards", title: "Film Title Cards", sub: "Typography · Thumbnails", kind: "design",
          logline: "Type that sells the film before it plays.",
          meta: "Typography · 2025–26", colors: ["#f1f1f1", "#bdbdbd"], dark: true, images: [], image: "",
          story: "Your process for titles and thumbnails.", credits: [["Design", "Davyne Ogambi"]] },
        { slug: "key-art", title: "Event Recap Key Art", sub: "Layout · Social graphics", kind: "design",
          logline: "Recap graphics that stop the scroll.",
          meta: "Layout · Social · 2026", colors: ["#3a5bff", "#101a66"], images: [], image: "",
          story: "Formats, templates, turnaround.", credits: [["Design", "Davyne Ogambi"]] }
      ]
    }
  ],

  // Opening splash shown once per visit (visitors can skip it). Set enabled:false to turn it off.
  intro: {
    enabled: true,
    lines: ["I make things worth watching.", "Films, stills and brands, shaped around the people behind them."],
    kicker: "Let's make something good.",
    duration: 7000                      // milliseconds
  },

  // The "work with me" page at /#creator
  creator: {
    eyebrow: "Filmmaker · Photographer · Designer",
    heading: "Your story, well told.",
    text: "I'm Davyne, a filmmaker, photographer and designer from Nairobi. I make films, event photography and brand design for music, tech, community and the brands behind them. You bring the idea, and I'll help turn it into something people want to watch and share.",
    coverEyebrow: "What I cover",
    coverHeading: "Work I make",
    formatsEyebrow: "Formats",
    formatsHeading: "What you can book",
    formats: ["Event films and recaps", "Interview and artist series", "Concert, event and conference photography", "Posters, key art and social graphics", "Brand identity and logo systems"],
    // Optional rate card. Leave amount "" to hide it.
    rate: { label: "Starting rate", amount: "", per: "", includes: [] },
    // Optional "what I'd make for you" examples. Leave items [] to hide the section.
    // item: { title: "...", text: "...", image: "assets/x.jpg", href: "https://..." }
    spec: { eyebrow: "Sample work", heading: "What I'd make for you", text: "", items: [] },
    briefEyebrow: "Work with me",
    briefHeading: "Tell me what you're making.",
    briefText: "Share the idea, who it's for and where it will live. I'll come back with a plan and a quote within two working days.",
    briefNote: "Every brief gets its own quote."
  },

  brandsTitle: "Worked with",
  brands: [
    { name: "SBN Media", logo: "assets/brands/sbn-media.png", href: "https://www.instagram.com/sbnmedia._/", height: 64 },
    { name: "CITAM Karen", logo: "assets/brands/citam-karen.png", href: "https://www.instagram.com/citamkaren/", height: 72 },
    { name: "Kolacopia", logo: "assets/brands/kolacopia.png", href: "https://www.instagram.com/kolacopia/", note: "via SBN Media", height: 64 },
    { name: "Active Vibes KE", logo: "assets/brands/active-vibes-ke.png", href: "https://www.instagram.com/activevibeske/", note: "via SBN Media", height: 60 }
  ],

  about: {
    eyebrow: "About · Liner notes",
    opener: [["I tell stories through ", ""], ["video", "a"], [". Sometimes ", ""], ["stills", "b"], [". Sometimes ", ""], ["a brand", "b"], [".", ""]],
    portrait: "",                       // e.g. "assets/portrait.jpg"
    portraitAlt: "Portrait of Davyne Ogambi",
    chapters: [
      { label: "Chapter 01 · Where I'm from", title: "Your origin story, one line.", text: "Two or three sentences about where you come from and what shaped how you see things." },
      { label: "Chapter 02 · How I started", title: "The honest beginning.", text: "The first camera, the first project, the first thing you're a little embarrassed by and glad exists." },
      { label: "Chapter 03 · A turning point", title: "The moment it became real.", text: "The first client, the first big break, the email that changed something." },
      { label: "Chapter 04 · How I work", title: "A conversation first, not a meeting.", text: "What clients can expect: how you start, how you run a set, how you deliver." }
    ]
  },

  servicesIntro: "Every project is priced to its scope. Tell me your budget in the form below and I'll come back with what's possible.",
  process: [
    ["We talk", "About you, what you believe in and what you like. Not a sales pitch."],
    ["I shape the idea", "A concept that's true to you, kept simple and properly professional."],
    ["We pick the package", "The scope, timeline and turnaround that fit your budget."],
    ["We make it", "A relaxed set, real moments, and a cut you're proud to share."]
  ],
  services: [
    { title: "Film & series", list: ["Documentaries and recaps", "Interview and artist series", "Event and brand films", "Editing and voiceover-led stories"] },
    { title: "Photography", list: ["Concerts and festivals", "Conferences and corporate events", "Community events", "Candid and editorial"] },
    { title: "Brand design", list: ["Identity and logo systems", "Posters and key art", "Title cards and thumbnails", "Social templates"] }
  ],

  contact: {
    heading: "Your story next?",
    text: "Tell me what you're making, who it's for and roughly what you'd like to spend. I read every message and reply within two working days.",
    currency: "KES",
    budgetPlaceholder: "e.g. 150,000"
  }
};
