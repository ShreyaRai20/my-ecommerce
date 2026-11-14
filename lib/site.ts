// One place for brand text. Change these when you rename the project.
export const siteConfig = {
  name: "Astro",
  practitioner: "[Practitioner Name]",
  role: "Astrologer, tarot reader and healer",
  aboutText:
    "A short story goes here: how the practice began, what guides it, and what you can expect when you work together.",
  credentials: ["[Qualification or training]", "[Years of practice]", "[Areas of focus]"],

  tagline:
    "Astrology, tarot and healing sessions, plus rudraksh, crystals and oracle cards.",

  contact: {
    email: "hello@example.com",
    phone: "+91 98765 43210",
    whatsapp: "919876543210", // digits only, with country code
    address: "123 Example Street, City, State 000000, India",
    hours: "Mon to Sat, 10:00 am to 6:00 pm IST",
  },

  shipping: {
    processing: "1 to 2 business days",
    delivery: "3 to 7 business days",
    freeOver: 1999, // rupees
    flatFee: 99, // rupees
  },

  returns: {
    windowDays: 7,
    refundTime: "5 to 7 business days",
  },

  legalUpdated: "14 November 2026",

  // Extra About page copy. aboutText and credentials above are used there too.
  about: {
    intro:
      "A space for people who want clarity, calm and a clearer sense of direction. Sessions are personal, unhurried and grounded in practice.",
    story: [
      "Today the practice offers one-to-one sessions, small group workshops and a carefully chosen shop of rudraksha, crystals and oracle cards, each picked for quality and meaning.",
    ],
    stats: [
      { value: "10+", label: "Years of practice" },
      { value: "5,000+", label: "Sessions held" },
      { value: "30+", label: "Countries served" },
      { value: "4.9", label: "Average rating" },
    ],
  },
}

export const formatRupees = (n: number) => `₹${n.toLocaleString("en-IN")}`