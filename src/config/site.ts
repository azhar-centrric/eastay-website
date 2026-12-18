/**
 * Central site configuration. PLACEHOLDER values should be replaced with real details.
 * Hostel-specific data lives in hostels.ts.
 */

export const siteConfig = {
  name: "Eastay Hostels",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Shared AC and non-AC rooms at Eastay Hostels in Kakkanad and Vennala, Ernakulam. See prices, book a visit on WhatsApp or send an enquiry.",
  logo: { src: "/eastay-logo.png", width: 1200, height: 441, alt: "Eastay Hostels" },

  hero: {
    /** [before, emphasised, after] */
    headline: ["Comfortable AC rooms, ", "simply priced", "."] as const,
    /** Shown as written. (A {price} token would be replaced with the lowest monthly price from hostels.ts.) */
    description: "Our Rooms start from ₹4,000/month.",
    image: { src: encodeURI("/hostel images/hostel.webp"), width: 1800, height: 771, alt: "Eastay hostel building surrounded by palm trees" },
  },

  /** Headline "from" rent shown on the hero and pricing cards. */
  startingRent: 4000,

  contact: {
    phoneDisplay: "+91 8138841989",
    phoneHref: "tel:+918138841989",
    /** Digits only, international format. Set NEXT_PUBLIC_WHATSAPP_NUMBER to override. */
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "918138841989",
    whatsappDisplay: "+91 8138841989",
    email: "eastaygroup@gmail.com",
    instagramHandle: "@eastayhostels",
    instagramUrl: "https://www.instagram.com/eastayhostels/",
    location: "Kakkanad & Vennala, Ernakulam",
  },
} as const;

/** General WhatsApp message, used as a fallback from the enquiry form. */
export const generalWhatsAppMessage = "Hi Eastay, I'd like to know more about your hostels.";
