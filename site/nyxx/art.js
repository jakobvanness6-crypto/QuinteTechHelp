// ============================================================
//  MIXED BY NYXX: the settings and the backup art list.
//
//  Normal updates happen in her Google Sheet, not here.
//  Once the Sheet is published as CSV, paste its link into
//  sheetCsvUrl below and the site reads the Sheet on every visit.
//  The list further down is only used if the Sheet is blank or
//  can't be reached, so the site never shows an empty wall.
//
//  Sheet columns (row 1, any order, spelling as shown):
//    Photo | Title | Bird | Medium | Size | Price | Status | Buy link | Featured | Notes
//  Photo:    a filename in /nyxx/images/ (like raven-moon.jpg) or a full https:// image link
//  Status:   available or sold
//  Buy link: a payment link for that painting (Square, Stripe, PayPal); leave blank to show "Reserve it"
//  Featured: 1, 2 or 3 puts the painting on the magenta wall (2 is the big middle one)
// ============================================================

const SITE = {
  artistName: "Mixed by Nyxx",
  tagline: "Painted loud, signed Nyxx.",
  kicker: "Birds with attitude",
  about: "She paints birds the way they feel rather than the way field guides draw them: ravens in electric colour, ostriches with personality to spare, herons built from a thousand white strokes. Every piece is an original, worked in thick acrylic on canvas, with the odd lamp shade or stone thrown in when inspiration strikes.",
  location: "Peterborough, Ontario",
  email: "",                 // PLACEHOLDER: her email, for the contact form fallback and footer
  instagram: "",             // PLACEHOLDER: full Instagram link, like https://instagram.com/her-handle
  formEndpoint: "",          // Web3Forms: https://api.web3forms.com/submit
  formKey: "",               // Web3Forms access key, made with her email
  sheetCsvUrl: "",           // PLACEHOLDER: her Google Sheet, File > Share > Publish to web > CSV link
  preview: true              // shows the preview ribbon and placeholder notes; set false at launch
};

const ART = [
  {
    "file": "bertha-and-ernestine.jpg",
    "title": "Bertha & Ernestine",
    "bird": "Ostriches",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "2",
    "note": "Named for their Sesame Street colours."
  },
  {
    "file": "ostrich-in-fire.jpg",
    "title": "Ostrich in Fire",
    "bird": "Ostriches",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "1",
    "note": ""
  },
  {
    "file": "raven-moon.jpg",
    "title": "Raven Moon",
    "bird": "Ravens",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "3",
    "note": ""
  },
  {
    "file": "gold-leaf-raven.jpg",
    "title": "Gold Leaf Raven",
    "bird": "Ravens",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "crane-under-the-moon.jpg",
    "title": "Crane Under the Moon",
    "bird": "Cranes",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "raven-on-red.jpg",
    "title": "Raven on Red",
    "bird": "Ravens",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "great-heron-at-dusk.jpg",
    "title": "Great Heron at Dusk",
    "bird": "Herons",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "crane-in-bloom.jpg",
    "title": "Crane in Bloom",
    "bird": "Cranes",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "white-heron.jpg",
    "title": "White Heron",
    "bird": "Herons",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "heron-fishing.jpg",
    "title": "Heron Fishing",
    "bird": "Herons",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "available",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "birch-forest-stag.jpg",
    "title": "Birch Forest Stag",
    "bird": "More",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "northern-lights-lamp.jpg",
    "title": "Northern Lights Lamp",
    "bird": "More",
    "medium": "Painted lamp shade",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "rainbow-penguin.jpg",
    "title": "Glow-in-the-Dark Rainbow Penguin",
    "bird": "More",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": "A rainbow penguin that glows when the lights go out."
  },
  {
    "file": "the-bridge.jpg",
    "title": "The Bridge",
    "bird": "More",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "heron-on-stone.jpg",
    "title": "Heron on Stone",
    "bird": "Herons",
    "medium": "Painted stone",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "wildflowers-at-dusk.jpg",
    "title": "Wildflowers at Dusk",
    "bird": "More",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "raven-in-blue.jpg",
    "title": "Raven in Blue",
    "bird": "Ravens",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "wood-duck.jpg",
    "title": "Wood Duck",
    "bird": "Ducks & doves",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  },
  {
    "file": "mourning-dove.jpg",
    "title": "Mourning Dove",
    "bird": "Ducks & doves",
    "medium": "Acrylic on canvas",
    "size": "",
    "price": "",
    "status": "sold",
    "buyLink": "",
    "featured": "",
    "note": ""
  }
];
