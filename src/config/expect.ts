/**
 * Copy and media for the homepage "Why we're your best food plug" section.
 *
 * OWNER TO CONFIRM before launch: "Made fresh" and "Events too" are promises about the business,
 * not facts the site can check. Edit or remove anything that is not true for Yanga Cuisine.
 *
 * Tokens filled in automatically from the live menu:
 *   {dishes}      number of visible dishes
 *   {categories}  menu category names, for example "Rice, noodles & pasta, soups and more"
 *
 * MEDIA: each item shows its own image or video in the big frame when it is hovered,
 * focused or tapped. The files below are placeholders reusing the supplied Instagram photos
 * at different crops. Replace them with real photos or videos:
 *
 *   Image: { type: "image", src: "/brand/your-photo.jpg", alt: "…" }
 *   Video: { type: "video", src: "https://res.cloudinary.com/<cloud>/video/upload/….mp4",
 *            poster: "https://res.cloudinary.com/<cloud>/video/upload/….jpg", alt: "…" }
 *
 * Image and poster files must be local (/brand/…) or hosted on res.cloudinary.com; any other host
 * must first be added to `images.remotePatterns` in next.config.ts or the page will error.
 * Videos play muted and looping. Use MP4 (H.264), not .mov (many browsers cannot play .mov). Keep them short (under 20 seconds, under 2 MB) and always give a poster image: it shows instantly and is all that loads on slow connections.
 * `zoom` (1 to 2) and `position` (for example "80% 30%") re-crop an image without editing it.
 */
export interface ExpectMedia {
  type: "image" | "video";
  src: string;
  alt: string;
  poster?: string;
  caption?: string;
  position?: string;
  zoom?: number;
}

export interface ExpectItem {
  title: string;
  text: string;
  media: ExpectMedia;
}

export const expectSection: { heading: string; intro: string; items: ExpectItem[] } = {
  heading: "Why we’re your best food plug",
  intro: "No fuss, no guesswork. Here is what to expect every time you order from Yanga Cuisine.",
  // Order: left top, left bottom, right top, right bottom.
  items: [
    {
      title: "Multiple dishes",
      text: "{categories}. Something for every craving and everyone at the table.",
      media: {
        type: "image",
        src: "/brand/hero-plate.jpg",
        alt: "A plate with spaghetti, glazed chicken, fried plantain, roasted yam cubes and salad",
        caption: "A mixed plate",
      },
    },
    {
      title: "Made fresh",
      text: "Cooked fresh for your order, with ingredients chosen for flavour, so every plate tastes the way it should.",
      media: {
        type: "video",
        src: "/brand/made-fresh.mp4",
        poster: "/brand/made-fresh.jpg",
        alt: "Four Yanga Cuisine rice dishes side by side",
        caption: "Our rice dishes",
      },
    },
    {
      title: "A real reply",
      text: "Order on WhatsApp and a real person confirms your order, availability and delivery before anything is final.",
      media: {
        type: "image",
        src: "/brand/reply.jpeg",
        alt: "Close-up of glazed chicken on a black plate",
        position: "80% 38%",
        zoom: 1,
      },
    },
    {
      title: "Events too",
      text: "Planning a party or a get-together? Message us and let’s work out the food together.",
      media: {
        type: "video",
        src: "/brand/events.mp4",
        poster: "/brand/events.jpg",
        alt: "Close-up of fried plantain and fresh salad",
        position: "18% 62%",
        zoom: 1.6,
      },
    },
  ],
};