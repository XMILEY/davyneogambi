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
  instagram: "bizi4dave",
  phone: "+254718076738",
  phoneDisplay: "+254 718 076 738",
  partner: { prefix: "Proudly working with", name: "SBN Media", handle: "@sbnmedia._", href: "https://www.instagram.com/sbnmedia._/", logo: "assets/brands/sbn-media.png" },              // without the @
  url: "https://davyneogambi.vercel.app",
  description: "Davyne Ogambi is a Nairobi-based filmmaker, photographer and designer telling stories for music, tech, community and brands.",

  // Optional: paste a Formspree / Getform / Web3Forms endpoint to receive
  // inquiries in your inbox. Leave "" to open the visitor's email app instead.
  formEndpoint: "https://api.web3forms.com/submit",
  formAccessKey: "2be9c9e7-ffb0-45b8-9bcb-18a7b9380307",   // Web3Forms public key; submissions go to davyneogambi@gmail.com

  // Optional extras. Anything left empty ("" or []) simply does not appear on the site.
  integrations: {
    whatsapp: "254718076738",                      // WhatsApp number, digits only. Shown on the Work with me page only
    whatsappText: "Hi Davyne, I saw your portfolio and I'd like to work with you.",
    bookingUrl: "https://cal.com/davyne-ogambi-wielzd",                                 // Cal.com / Calendly link, e.g. "https://cal.com/yourname/intro-call"
    payUrl: "",                                     // IntaSend / Paystack / Flutterwave hosted payment link for booking deposits
    payLabel: "Pay a booking deposit",
    instagramFeedId: "",                            // Behold.so feed ID: shows your latest Instagram posts and reels
    youtubeChannelId: "",                           // YouTube channel ID (starts with UC...): adds a "Latest on YouTube" row
    newsletter: true                                // "Follow new work" signup in the footer (arrives by email through Web3Forms)
  },
  // Testimonials: [{ quote: "...", name: "Name", role: "Company or role" }]. Leave empty to hide the section.
  testimonials: [],

  // Slugs shown in the rotating hero (in order)
  featured: ["detty-december-film", "terms-of-the-king", "most-wanted-highlight", "detty-december-photos", "aflewo-2026", "terms-of-the-king-photos", "wedding-film", "aflewo-2026-photos"],

  rails: [
    {
      id: "films", title: "Films", sub: "Events · Weddings · Highlights",
      items: [
        { slug: "sol-fest-2026-film", title: "Sol Fest 2026 \u00b7 The After Movie", sub: "After movie \u00b7 Sol Fest 2026", kind: "film", soon: true,
          logline: "The Sol Fest 2026 after movie is coming soon.",
          meta: "After movie \u00b7 Sol Fest 2026 \u00b7 SBN Media",
          colors: ["#f5a524", "#2a1405"], image: "https://meta-global.content.vidflow.co/studio/exznum42/deliverable/fpctcsj5/media/rzqymzlu/SBNMedia142.jpg?width=480&height=480&optimize=image",
          story: "The Sol Fest 2026 after movie is coming soon. Three nights of Kenyan music, cut into one film. In the meantime, the photographs are already live in the gallery.",
          links: [{ label: "See the photos", href: "https://galleries.vidflow.co/fpctcsj5" }, { label: "Sol Fest on Instagram", href: "https://www.instagram.com/solfestafrica/" }],
          credits: [["Event", "Sol Fest 2026, Nairobi"], ["Produced under", "SBN Media"]] },
        { slug: "detty-december-film", title: "Detty December \u00b7 The Film", sub: "Aftermovie \u00b7 Detty Dezemba Festival 2026", kind: "film",
          logline: "Wizkid, Uncle Waffles, Mistac and Leemckrazy live in Nairobi.",
          meta: "Aftermovie \u00b7 Detty Dezemba Festival 2026 \u00b7 SBN Media",
          colors: ["#ff6b4a", "#2a0d0d"], youtube: "L9WzkBKd1xw", image: "",
          story: "Nairobi, you understood the assignment!\n\nOne festival. An unforgettable experience. And a lineup that brought the heat. Headlined by the legendary Wizkid, alongside electrifying performances from Uncle Waffles, Mistac and Leemckrazy, Detty Dezemba Festival was a celebration of music, culture and pure entertainment.\n\nFrom the first beat to the final moment, the energy was unmatched. Relive the experience.",
          links: [{ label: "See the photos", href: "https://galleries.vidflow.co/f9v8zbpb" }],
          credits: [["Event", "Detty Dezemba Festival 2026, Nairobi"], ["Produced under", "SBN Media"], ["Partners", "Total Stewards, SBN Media"]] },
        { slug: "terms-of-the-king", title: "Terms of the King · Christmas Cantata", sub: "Christmas Cantata \u00b7 CITAM Karen", kind: "film",
          logline: "A Christmas Cantata presented by CITAM Karen.",
          meta: "Christmas Cantata \u00b7 Live stream \u00b7 CITAM Karen \u00b7 SBN Media",
          colors: ["#c8961e", "#2a0d0d"], youtube: "i4F08PXgDlM", image: "",
          story: "Experience the beauty and wonder of Christmas through Terms of the King, a special Christmas Cantata presented by CITAM Karen.\n\nJoin us as we celebrate the birth of Jesus Christ, the King of Kings, through a powerful presentation of music, drama, worship, and the message of God's love.\n\nMay this presentation remind us of the true meaning of Christmas and the greatest gift ever given to humanity — Jesus Christ.\n\n#TermsOfTheKing #ChristmasCantata2026 #CITAMKaren #ChristmasCelebration #KingOfKings",
          photo: { src: "assets/cantata-show-director.jpg", alt: "Show Director badge for Davyne Ogambi at Terms of the King, SBN Media", caption: "My Show Director pass for Terms of the King." },
          credits: [["Presented by", "CITAM Karen"], ["Written by", "Fred Omondi (BUDA BOSS)"], ["Produced by", "SBN Media"], ["Director of production", "Kenneth Kissinjer"], ["Executive producer", "Ken Njuguna"], ["Show director & technical director", "Davyne Ogambi"], ["Show caller", "Buda Boss"], ["Streaming", "Subira Savali"], ["Sound engineer", "Jim Mochama (Jim-na-sticks)"], ["Screens", "Joy Olivia"], ["Stage management", "Faith Mwende, Caleb Chemwa"], ["Photographer", "Emmanuel Chasia"], ["Reels & BTS", "Andrew"], ["Camera crew", "Trevis Ogambi, Faith Mhanga, Alvin Muchemi, Japheth, Duwayne"], ["Production assistant", "Brian Chir"], ["Overflow audio-visual engineer", "Sam"]],
          cast: [["Act 1 · Opening cast", ["Abby — The Voice, Anna", "Perez — The Voice", "Isaac — The Voice, Voice of God", "Billy — The Voice, David", "Luise — The Voice", "Marjorie — The Voice", "Neema — The Voice", "Annete — The Voice", "Comfort — The Voice", "Debbie — The Voice", "Juma — Samuel", "Vincent — Saul", "Njane — Elder 1", "Irangi — Elder 2", "Jack — Elder 3"]], ["Act 2 · Additional cast", ["Sudi — Jesse, Uriah", "MC Black — Abner, Joab", "Josh — Spy, Soldier 2, Voice 1", "Mike Bodo — Goliath", "Juanito — Soldier 1", "Kimutz — Eliab", "Kevin — David’s Man", "Mark — Soldier 3, Voice 2", "Chantal — Woman 2, Michal", "Dorothy — Woman 1", "Stella — Woman 3", "Christine — Woman 4", "Leeban — Jonathan, Absalom", "Arlene — Witch of Endor", "Roba — Nathan"]], ["Act 3 · Additional cast", ["Kayla — Paltiel", "Victory — Bathsheba", "Jeremiah — Bathsheba’s Servant", "Risper — Tamar"]], ["Act 4 · Additional cast", ["Danny — David’s Man", "Asaph — David’s Man", "Herbert — David’s Man", "Leroy — David’s Man"]], ["Act 5 · Additional cast", ["Amishidai — Narrator", "Pastor Steve — Messenger", "Shtone — Simeon", "Mary — Maureen"]]] },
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
          credits: [["Filmed by", "Davyne Ogambi"], ["Produced under", "SBN Media"]] },
        { slug: "cowboy-event", title: "Cowboy Event", sub: "Event reel", kind: "film",
          logline: "A cowboy-themed night, shot and edited as a reel.",
          meta: "Event reel · Instagram",
          colors: ["#b5651d", "#2b1708"], instagram: "DbTiMMjTNoA", image: "",
          story: "A cowboy-themed event, shot and edited by me as an Instagram reel.",
          credits: [["Shot & edited", "Davyne Ogambi"]] }
      ]
    },
    {
      id: "stills", title: "Gallery", sub: "Events · Music · Candid moments",
      items: [
        { slug: "sol-fest-2026-photos", title: "Sol Fest 2026", sub: "Event photography · The Heritage Collective", kind: "stills",
          logline: "One of Kenya's biggest music festivals, caught in frames.",
          meta: "Event photography · Sol Fest 2026 · Nairobi · SBN Media",
          colors: ["#f5a524", "#2a1405"], images: [],
          image: "https://meta-global.content.vidflow.co/studio/exznum42/deliverable/fpctcsj5/media/rzqymzlu/SBNMedia142.jpg?width=480&height=480&optimize=image",
          story: "Sol Fest was born in 2021, when Sauti Sol and Sol Generation set out to build a home for Kenyan music, and every December it fills Nairobi with the proof. In 2026 the festival ran across three nights, and this is how it looked from the front: the roar of the crowd, light cutting through the dark, artists giving everything and strangers turning into one voice.\n\nThese are the frames I took for SBN Media, shot with a lot of love for catching a moment exactly the way it feels. Open the full gallery to relive the night, and keep an eye on Films: the Sol Fest after movie is coming soon.",
          links: [{ label: "View the full gallery", href: "https://galleries.vidflow.co/fpctcsj5" }, { label: "Sol Fest on Instagram", href: "https://www.instagram.com/solfestafrica/" }],
          credits: [["Event", "Sol Fest 2026, Nairobi"], ["Photography", "Davyne Ogambi"], ["Produced under", "SBN Media"], ["Festival", "Sol Fest · @solfestafrica"]] },
        { slug: "detty-december-photos", title: "Detty December", sub: "Event photography · Total Stewards", kind: "stills",
          logline: "The photographs from Detty December.",
          meta: "Event photography · Detty December · SBN Media",
          colors: ["#ff6b4a", "#2a0d0d"],
          images: [{ src: "assets/detty-uncle-waffles.jpg", name: "Uncle Waffles", bio: "Swazi-born, South Africa-based DJ and producer Lungelihle Zwane is one of amapiano's biggest names. Billboard has called her the \u201cprincess of amapiano\u201d, and she is famous for her dancing as much as her sets." }, {"src": "assets/detty-uncle-waffles-2.jpg", "name": "Uncle Waffles · On the decks"}, {"src": "assets/detty-uncle-waffles-3.jpg", "name": "Uncle Waffles"}, {"src": "assets/detty-uncle-waffles-4.jpg", "name": "Uncle Waffles · The dancers"}, {"src": "assets/detty-uncle-waffles-5.jpg", "name": "Uncle Waffles · Full set"}, {"src": "assets/detty-wizkid-1.jpg", "name": "Wizkid", "bio": "Grammy-winning Nigerian singer and songwriter Ayodeji Balogun, known as Wizkid or Starboy, is a leading voice in Afrobeats. Born in Lagos, he started recording at the age of 11."}, {"src": "assets/detty-wizkid-2.jpg", "name": "Wizkid"}, {"src": "assets/detty-wizkid-3.jpg", "name": "Wizkid · Starboy"}, {"src": "assets/detty-wizkid-4.jpg", "name": "Wizkid · The full stage"}, {"src": "assets/detty-wizkid-5.jpg", "name": "The dancers · Wizkid's set"}, {"src": "assets/detty-azeezah-1.jpg", "name": "Azeezah Walyse", "bio": "Kenyan MC, broadcaster and event host, born Aziza Wanjiru Hashim and raised in Nairobi. Pulse Uganda counts her among East Africa's most recognisable media personalities, working across radio, television and big live events."}, {"src": "assets/detty-azeezah-2.jpg", "name": "Azeezah Walyse"}, {"src": "assets/detty-azeezah-3.jpg", "name": "Azeezah Walyse"}, {"src": "assets/detty-azeezah-4.jpg", "name": "Azeezah Walyse · On stage"}, {"src": "assets/detty-leemckrazy-1.jpg", "name": "Lee McKrazy", "bio": "South African amapiano vocalist and songwriter Linda Mnisi, known as Lee McKrazy, comes from Diepkloof, Soweto. He began his music career in 2015 and has worked with DJ Maphorisa, Sjava and Sir Trill."}, {"src": "assets/detty-leemckrazy-2.jpg", "name": "Lee McKrazy"}, {"src": "assets/detty-leemckrazy-3.jpg", "name": "Lee McKrazy"}, {"src": "assets/detty-leemckrazy-4.jpg", "name": "Lee McKrazy"} ],
          image: "https://meta-global.content.vidflow.co/studio/exznum42/deliverable/f9v8zbpb/media/usvwt3qk/SBNMedia104.jpg?width=480&height=480&optimize=image",
          story: "Detty December, in frames. Every photograph in this gallery is mine, shot with a lot of passion and a love for catching moments exactly the way they feel. We worked with Total Stewards on this one, and it was a good one. Browse the full set below.",
          links: [{ label: "View the full gallery", href: "https://galleries.vidflow.co/f9v8zbpb" }, { label: "Total Stewards on Instagram", href: "https://www.instagram.com/totalstewardservices/" }],
          credits: [["Photography", "Davyne Ogambi"], ["Partners", "Total Stewards, SBN Media"]] },
        { slug: "aflewo-2026-photos", title: "AFLEWO 2026", sub: "Event photography · 2026", kind: "stills",
          logline: "The photographs from AFLEWO 2026.",
          meta: "Event photography · 2026 · SBN Media",
          colors: ["#7b2cbf", "#240046"], images: [],
          image: "https://meta.vidflow.co/studio/exznum42/deliverable/o56z0a74/media/y8nujvqe/AFLEWO59.jpg?width=480&height=480&optimize=image",
          story: "The photographs I took at Aflewo 2026 for SBN Media. The full set is in an online gallery. Use the button below to browse every photo.",
          links: [{ label: "View the full gallery", href: "https://galleries.vidflow.co/o56z0a74" }],
          credits: [["Photography", "Davyne Ogambi"], ["Produced under", "SBN Media"]] },
        { slug: "terms-of-the-king-photos", title: "Terms of the King · Photos", sub: "Christmas Cantata · Photography by Emmanuel Chasia", kind: "stills",
          logline: "The photographs from the Christmas Cantata.",
          meta: "Event photography · Christmas Cantata · CITAM Karen · SBN Media",
          colors: ["#c8961e", "#2a0d0d"], images: [],
          image: "https://meta-global.content.vidflow.co/studio/exznum42/deliverable/xp889wu4/media/k8y6i5ql/SBNMedia121.jpg?width=480&height=480&optimize=image",
          story: "The photographs from Terms of the King, the Christmas Cantata presented by CITAM Karen, proudly taken by Emmanuel Chasia.",
          links: [{ label: "View the full gallery", href: "https://galleries.vidflow.co/xp889wu4" }, { label: "Emmanuel Chasia on Instagram", href: "https://www.instagram.com/man_u.e.l/" }, { label: "Watch the cantata", href: "https://www.youtube.com/watch?v=i4F08PXgDlM" }],
          credits: [["Photography", "Emmanuel Chasia"], ["Presented by", "CITAM Karen"], ["Produced by", "SBN Media"]] }
      ]
    },
    {
      id: "live", title: "Live production", sub: "Live performances · Live streams",
      items: [
        { slug: "terms-of-the-king-live", title: "Terms of the King · Christmas Cantata", sub: "Christmas Cantata \u00b7 Live stream \u00b7 CITAM Karen", kind: "film",
          logline: "A Christmas Cantata presented by CITAM Karen.",
          meta: "Live stream \u00b7 Christmas Cantata \u00b7 CITAM Karen \u00b7 SBN Media",
          colors: ["#c8961e", "#2a0d0d"], youtube: "i4F08PXgDlM", image: "",
          story: "Experience the beauty and wonder of Christmas through Terms of the King, a special Christmas Cantata presented by CITAM Karen.\n\nJoin us as we celebrate the birth of Jesus Christ, the King of Kings, through a powerful presentation of music, drama, worship, and the message of God's love.\n\nMay this presentation remind us of the true meaning of Christmas and the greatest gift ever given to humanity — Jesus Christ.\n\n#TermsOfTheKing #ChristmasCantata2026 #CITAMKaren #ChristmasCelebration #KingOfKings",
          photo: { src: "assets/cantata-show-director.jpg", alt: "Show Director badge for Davyne Ogambi at Terms of the King, SBN Media", caption: "My Show Director pass for Terms of the King." },
          credits: [["Presented by", "CITAM Karen"], ["Written by", "Fred Omondi (BUDA BOSS)"], ["Produced by", "SBN Media"], ["Director of production", "Kenneth Kissinjer"], ["Executive producer", "Ken Njuguna"], ["Show director & technical director", "Davyne Ogambi"], ["Show caller", "Buda Boss"], ["Streaming", "Subira Savali"], ["Sound engineer", "Jim Mochama (Jim-na-sticks)"], ["Screens", "Joy Olivia"], ["Stage management", "Faith Mwende, Caleb Chemwa"], ["Photographer", "Emmanuel Chasia"], ["Reels & BTS", "Andrew"], ["Camera crew", "Trevis Ogambi, Faith Mhanga, Alvin Muchemi, Japheth, Duwayne"], ["Production assistant", "Brian Chir"], ["Overflow audio-visual engineer", "Sam"]],
          cast: [["Act 1 · Opening cast", ["Abby — The Voice, Anna", "Perez — The Voice", "Isaac — The Voice, Voice of God", "Billy — The Voice, David", "Luise — The Voice", "Marjorie — The Voice", "Neema — The Voice", "Annete — The Voice", "Comfort — The Voice", "Debbie — The Voice", "Juma — Samuel", "Vincent — Saul", "Njane — Elder 1", "Irangi — Elder 2", "Jack — Elder 3"]], ["Act 2 · Additional cast", ["Sudi — Jesse, Uriah", "MC Black — Abner, Joab", "Josh — Spy, Soldier 2, Voice 1", "Mike Bodo — Goliath", "Juanito — Soldier 1", "Kimutz — Eliab", "Kevin — David’s Man", "Mark — Soldier 3, Voice 2", "Chantal — Woman 2, Michal", "Dorothy — Woman 1", "Stella — Woman 3", "Christine — Woman 4", "Leeban — Jonathan, Absalom", "Arlene — Witch of Endor", "Roba — Nathan"]], ["Act 3 · Additional cast", ["Kayla — Paltiel", "Victory — Bathsheba", "Jeremiah — Bathsheba’s Servant", "Risper — Tamar"]], ["Act 4 · Additional cast", ["Danny — David’s Man", "Asaph — David’s Man", "Herbert — David’s Man", "Leroy — David’s Man"]], ["Act 5 · Additional cast", ["Amishidai — Narrator", "Pastor Steve — Messenger", "Shtone — Simeon", "Mary — Maureen"]]] },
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
      id: "reels", title: "Reels", sub: "Behind the scenes · Event recaps", portrait: true,
      items: [
        { slug: "detty-december-reel", title: "Detty December \u00b7 Reel", sub: "Event reel \u00b7 Detty December", kind: "reel",
          logline: "A look at Detty December.",
          meta: "Event reel \u00b7 Instagram \u00b7 SBN Media",
          colors: ["#ff6b4a", "#2a0d0d"], instagram: "DhCid8strj_", image: "https://meta-global.content.vidflow.co/studio/exznum42/deliverable/f9v8zbpb/media/usvwt3qk/SBNMedia104.jpg?width=480&height=480&optimize=image",
          story: "A reel from Detty December. The full aftermovie and the photographs from the event are live too: see Films and Gallery.",
          links: [{ label: "See the photos", href: "https://galleries.vidflow.co/f9v8zbpb" }],
          credits: [["Produced under", "SBN Media"], ["Partners", "Total Stewards"]] },
        { slug: "kioli-bts", title: "Behind the Scenes · Live Stream Crew", sub: "BTS · John Kioli Kalua live stream", kind: "reel",
          logline: "The crew behind the live stream.",
          meta: "Behind the scenes · Instagram reel · SBN Media",
          colors: ["#3a86ff", "#0b1a40"], instagram: "DePXXujMTjd", image: "assets/reels/kioli-bts.jpg",
          story: "Behind the scenes with the crew I worked with on the live stream of John Kioli Kalua's farewell service. Shot and edited by Davyne Ogambi. The full live stream is on YouTube: use the button below.",
          links: [{ label: "Watch the full live stream", href: "https://www.youtube.com/watch?v=kjK4pInJOrs" }],
          credits: [["Shot & edited", "Davyne Ogambi"], ["Produced under", "SBN Media"]] },
        { slug: "kioli-bts-2", title: "More Behind the Scenes · Live Stream", sub: "BTS · John Kioli Kalua live stream", kind: "reel",
          logline: "A second look behind the live stream.",
          meta: "Behind the scenes · Instagram reel · SBN Media",
          colors: ["#2563c9", "#081633"], instagram: "DeL2yf4t0f4", image: "assets/reels/kioli-bts.jpg",
          story: "Another behind-the-scenes reel from the live stream of John Kioli Kalua's farewell service. Shot and edited by Davyne Ogambi. The full live stream is on YouTube: use the button below.",
          links: [{ label: "Watch the full live stream", href: "https://www.youtube.com/watch?v=kjK4pInJOrs" }],
          credits: [["Shot & edited", "Davyne Ogambi"], ["Produced under", "SBN Media"]] },
        { slug: "most-wanted-setup", title: "The Most Wanted · Event Setup", sub: "Setup · Kolacopia × Active Vibes KE", kind: "reel",
          logline: "Setting up The Most Wanted.",
          meta: "Event setup · Instagram reel · SBN Media",
          colors: ["#c1272d", "#3a0a0c"], instagram: "Dckqb4vtVLK", image: "assets/reels/most-wanted-setup.jpg",
          story: "The setup for The Most Wanted, the event by Kolacopia and Active Vibes KE. Shot and edited by Davyne Ogambi. The highlight film from the night is on YouTube: use the button below.",
          links: [{ label: "Watch the highlight film", href: "https://www.youtube.com/watch?v=7686WRECkeU" }],
          credits: [["Shot & edited", "Davyne Ogambi"], ["Produced under", "SBN Media"], ["Event by", "Kolacopia × Active Vibes KE"]] },
        { slug: "cowboy-event-reel", title: "Cowboy Event", sub: "Event reel", kind: "reel",
          logline: "A cowboy-themed night, shot and edited as a reel.",
          meta: "Event reel · Instagram",
          colors: ["#b5651d", "#2b1708"], instagram: "DbTiMMjTNoA",
          story: "A cowboy-themed event, shot and edited by me as an Instagram reel.",
          credits: [["Shot & edited", "Davyne Ogambi"]] }
      ]
    },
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
    { name: "Active Vibes KE", logo: "assets/brands/active-vibes-ke.png", href: "https://www.instagram.com/activevibeske/", note: "via SBN Media", height: 60 },
    { name: "Total Steward Services", logo: "assets/brands/total-steward-services.png", href: "https://www.instagram.com/totalstewardservices/", color: true, height: 50 },
    { name: "Sol Fest", logo: "assets/brands/sol-fest.png", href: "https://www.instagram.com/solfestafrica/", height: 64 }
  ],

  about: {
    eyebrow: "About · Liner notes",
    opener: [["I tell stories through ", ""], ["video", "a"], [". Sometimes ", ""], ["stills", "b"], [". Sometimes ", ""], ["a brand", "b"], [".", ""]],
    portrait: "assets/portrait.jpg",
    portraitAlt: "Portrait of Davyne Ogambi",
    chapters: [
      { label: "Chapter 01 · Where I'm from", title: "Memories, told like cinema.", text: "I'm a proud son of the Ogambi family, and I grew up in Kenya. What shaped the way I tell stories is a love for capturing joy: moments people can look back on, see themselves in and smile about. For me it has always been about making memories in a cinematic way." },
      { label: "Chapter 02 · How I started", title: "My first camera was my mom's phone.", text: "I cared about quality over quantity, so whenever a group asked me for a photo, I took the best one I could. In 2023 I started at CITAM Karen, working out how to make people watching online feel the service as if it were a movie." },
      { label: "Chapter 03 · A turning point", title: "Trusted with The Most Wanted.", text: "Under SBN Media, I was trusted to run production for The Most Wanted by Kolacopia: a full crew, several FX6 cameras and high-end gear, in front of more than 20,000 people and thousands more online. I had no experience at that scale and I was nervous, but I was confident I could deliver. That's when it became real." },
      { label: "Chapter 04 · How I work", title: "A conversation first.", text: "Every project starts with a conversation about what you want to make and whether it's achievable. In film and media, I believe everything is possible, so we start with your idea and find the way to get there." }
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
