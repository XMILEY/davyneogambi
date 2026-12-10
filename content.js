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
  featured: ["featured-film", "interview-series", "event-stills"],

  rails: [
    {
      id: "films", title: "Films", sub: "Directing · Camera · Edit",
      items: [
        { slug: "featured-film", title: "Your Featured Film", sub: "Documentary recap · 2026", kind: "film",
          logline: "One sentence that makes someone press play. What is it, and why should they care?",
          meta: "Documentary recap · 2026 · Client Name",
          colors: ["#c1272d", "#3a0a0c"],
          youtube: "",            // e.g. "dQw4w9WgXcQ" (the part after v=)
          image: "",              // e.g. "assets/featured-film.jpg"
          story: "Tell the story behind the project in two or three sentences: the brief, what you shot on, what you're proud of.",
          credits: [["Director", "Davyne Ogambi"], ["Camera", "Davyne Ogambi"], ["Edit", "Davyne Ogambi"], ["Client", "Client Name"]] },
        { slug: "interview-series", title: "The Interview Series", sub: "Interview series · 5 episodes · 2026", kind: "film",
          logline: "Five conversations about where the scene is heading.",
          meta: "Interview series · 5 episodes · 2026 · Client Name",
          colors: ["#7b2cbf", "#240046"], youtube: "", image: "",
          story: "Describe the format, the people, and your role.",
          credits: [["Director", "Davyne Ogambi"], ["Edit", "Davyne Ogambi"]] },
        { slug: "short-doc", title: "Short Documentary", sub: "Short documentary", kind: "film",
          logline: "A short film about something that matters to you.",
          meta: "Short documentary · 2025", colors: ["#1b6ca8", "#06223a"], youtube: "", image: "",
          story: "Why you made it and what you learned.", credits: [["Director", "Davyne Ogambi"]] },
        { slug: "profile-ep1", title: "Profile: Episode 1", sub: "Sports profile · Episode 1", kind: "film",
          logline: "A profile of someone worth knowing.",
          meta: "Profile series · 2025", colors: ["#2a9d8f", "#082b27"], youtube: "", image: "",
          story: "The subject, the access, the cut.", credits: [["Director", "Davyne Ogambi"]] }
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
